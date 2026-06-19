import uuid
from collections.abc import Sequence

from sqlalchemy import func, select

from app.models.order import Order
from app.models.order_item import OrderItem
from app.repositories.base import BaseRepository


class OrderRepository(BaseRepository[Order]):
    model = Order

    async def list_recent(
        self,
        *,
        limit: int,
        offset: int = 0,
        customer_id: uuid.UUID | None = None,
        status: str | None = None,
    ) -> Sequence[Order]:
        stmt = select(Order)
        if customer_id is not None:
            stmt = stmt.where(Order.customer_id == customer_id)
        if status is not None:
            stmt = stmt.where(Order.status == status)
        stmt = stmt.order_by(Order.created_at.desc()).limit(limit).offset(offset)
        return (await self.session.execute(stmt)).scalars().all()

    async def count_filtered(
        self,
        *,
        customer_id: uuid.UUID | None = None,
        status: str | None = None,
    ) -> int:
        stmt = select(func.count()).select_from(Order)
        if customer_id is not None:
            stmt = stmt.where(Order.customer_id == customer_id)
        if status is not None:
            stmt = stmt.where(Order.status == status)
        return (await self.session.execute(stmt)).scalar_one()

    async def count_for_customer(self, customer_id: uuid.UUID) -> int:
        stmt = select(func.count()).select_from(Order).where(
            Order.customer_id == customer_id
        )
        return (await self.session.execute(stmt)).scalar_one()

    async def count_items_for_product(self, product_id: uuid.UUID) -> int:
        stmt = select(func.count()).select_from(OrderItem).where(
            OrderItem.product_id == product_id
        )
        return (await self.session.execute(stmt)).scalar_one()
