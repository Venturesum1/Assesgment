import uuid
from decimal import Decimal

from sqlalchemy.exc import IntegrityError

from app.core.constants import OrderStatus
from app.core.logging import logger
from app.exceptions.domain import (
    CustomerNotFound,
    DatabaseError,
    InsufficientInventory,
    InvalidOrder,
    OrderNotFound,
    ProductNotFound,
)
from app.models.order import Order
from app.models.order_item import OrderItem
from app.repositories.customer_repo import CustomerRepository
from app.repositories.order_repo import OrderRepository
from app.repositories.product_repo import ProductRepository
from app.schemas.common import Page
from app.schemas.order import OrderCreate, OrderRead


class OrderService:
    """The transaction engine. Order creation must be atomic and concurrency-safe."""

    def __init__(
        self,
        products: ProductRepository,
        customers: CustomerRepository,
        orders: OrderRepository,
    ) -> None:
        self.products = products
        self.customers = customers
        self.orders = orders
        # All repos share ONE session -> one unit of work / one transaction.
        self.session = products.session

    async def create_order(self, data: OrderCreate) -> Order:
        # 0. Aggregate quantities per product (dedupe duplicate lines defensively).
        line_by_product: dict[uuid.UUID, int] = {}
        for item in data.items:
            if item.quantity <= 0:
                raise InvalidOrder("Quantity must be positive.")
            line_by_product[item.product_id] = (
                line_by_product.get(item.product_id, 0) + item.quantity
            )

        try:
            # 1. Validate customer exists.
            customer = await self.customers.get(data.customer_id)
            if customer is None:
                raise CustomerNotFound(data.customer_id)

            # 2 + 3. Lock product rows in deterministic order (deadlock-safe).
            product_ids = sorted(line_by_product.keys(), key=str)
            locked = await self.products.lock_for_update(product_ids)
            locked_map = {p.id: p for p in locked}

            # 4. Every referenced product must exist.
            missing = set(product_ids) - set(locked_map.keys())
            if missing:
                raise ProductNotFound(next(iter(missing)))

            # 5. Validate stock under lock.
            for pid, qty in line_by_product.items():
                product = locked_map[pid]
                if product.stock_quantity < qty:
                    raise InsufficientInventory(
                        product_id=pid,
                        requested=qty,
                        available=product.stock_quantity,
                    )

            # 6. Build order + items, snapshot unit_price, compute total server-side.
            order = Order(
                customer_id=customer.id,
                status=OrderStatus.CONFIRMED.value,
                total_amount=Decimal("0"),
            )
            total = Decimal("0")
            for pid, qty in line_by_product.items():
                product = locked_map[pid]
                order.items.append(
                    OrderItem(
                        product_id=pid,
                        quantity=qty,
                        unit_price=product.price,
                    )
                )
                total += product.price * qty
                # 7. Deduct stock on the locked row.
                product.stock_quantity -= qty
            order.total_amount = total

            self.session.add(order)
            # 8. Commit atomically (releases locks).
            await self.session.commit()
            await self.session.refresh(order)
            logger.info(
                "order.created",
                order_id=str(order.id),
                customer_id=str(customer.id),
                total=str(total),
                line_count=len(order.items),
            )
            return order

        except (
            CustomerNotFound,
            ProductNotFound,
            InsufficientInventory,
            InvalidOrder,
        ):
            # 9. Rollback safely; re-raise domain error for the handler.
            await self.session.rollback()
            raise
        except IntegrityError as exc:
            # DB CHECK(stock_quantity >= 0) backstop or constraint violation.
            await self.session.rollback()
            logger.warning("order.integrity_error", error=str(exc.orig))
            raise InsufficientInventory.from_integrity() from exc
        except Exception as exc:  # noqa: BLE001
            await self.session.rollback()
            logger.exception("order.unexpected_error")
            raise DatabaseError() from exc

    async def get(self, order_id: uuid.UUID) -> Order:
        order = await self.orders.get(order_id)
        if order is None:
            raise OrderNotFound(order_id)
        return order

    async def list(
        self,
        *,
        limit: int,
        offset: int,
        page: int,
        size: int,
        customer_id: uuid.UUID | None = None,
        status: str | None = None,
    ) -> Page[OrderRead]:
        items = await self.orders.list_recent(
            limit=limit, offset=offset, customer_id=customer_id, status=status
        )
        total = await self.orders.count_filtered(
            customer_id=customer_id, status=status
        )
        return Page.build(
            items=[OrderRead.model_validate(i) for i in items],
            total=total,
            page=page,
            size=size,
        )

    async def delete(self, order_id: uuid.UUID) -> None:
        order = await self.get(order_id)
        # Items cascade-delete via the relationship / FK.
        # NOTE: stock is intentionally NOT restored on delete (a deleted order is
        # not a return). A proper cancel-with-restock flow is a future enhancement.
        await self.session.delete(order)
        await self.session.commit()
