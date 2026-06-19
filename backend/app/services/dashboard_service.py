from decimal import Decimal

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.models.customer import Customer
from app.models.order import Order
from app.models.product import Product
from app.schemas.dashboard import DashboardSummary
from app.schemas.order import OrderRead
from app.schemas.product import ProductRead

settings = get_settings()


class DashboardService:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def summary(self) -> DashboardSummary:
        # Scalar metrics fetched in a single round-trip via scalar subqueries.
        scalar_stmt = select(
            select(func.count()).select_from(Product).scalar_subquery(),
            select(func.count()).select_from(Customer).scalar_subquery(),
            select(func.count()).select_from(Order).scalar_subquery(),
            select(
                func.coalesce(func.sum(Product.price * Product.stock_quantity), 0)
            ).scalar_subquery(),
        )
        total_products, total_customers, total_orders, inventory_value = (
            await self.session.execute(scalar_stmt)
        ).one()

        low_stock = (
            await self.session.execute(
                select(Product)
                .where(Product.stock_quantity <= settings.LOW_STOCK_THRESHOLD)
                .order_by(Product.stock_quantity.asc())
                .limit(20)
            )
        ).scalars().all()

        recent_orders = (
            await self.session.execute(
                select(Order).order_by(Order.created_at.desc()).limit(10)
            )
        ).scalars().all()

        return DashboardSummary(
            total_products=total_products,
            total_customers=total_customers,
            total_orders=total_orders,
            inventory_value=Decimal(inventory_value),
            low_stock_products=[ProductRead.model_validate(p) for p in low_stock],
            recent_orders=[OrderRead.model_validate(o) for o in recent_orders],
        )
