import uuid
from collections.abc import Sequence

from sqlalchemy import func, select

from app.core.config import get_settings
from app.models.product import Product
from app.repositories.base import BaseRepository

settings = get_settings()


class ProductRepository(BaseRepository[Product]):
    model = Product

    async def get_by_sku(self, sku: str) -> Product | None:
        stmt = select(Product).where(Product.sku == sku)
        return (await self.session.execute(stmt)).scalar_one_or_none()

    async def search(
        self, *, search: str | None, limit: int, offset: int
    ) -> Sequence[Product]:
        stmt = select(Product)
        if search:
            stmt = stmt.where(Product.product_name.ilike(f"%{search}%"))
        stmt = stmt.order_by(Product.created_at.desc()).limit(limit).offset(offset)
        return (await self.session.execute(stmt)).scalars().all()

    async def count_search(self, *, search: str | None) -> int:
        stmt = select(func.count()).select_from(Product)
        if search:
            stmt = stmt.where(Product.product_name.ilike(f"%{search}%"))
        return (await self.session.execute(stmt)).scalar_one()

    async def lock_for_update(self, product_ids: list[uuid.UUID]) -> list[Product]:
        """Pessimistic lock acquired in deterministic id order to avoid deadlocks."""
        stmt = (
            select(Product)
            .where(Product.id.in_(product_ids))
            .order_by(Product.id)
            .with_for_update()
        )
        return list((await self.session.execute(stmt)).scalars().all())

    async def low_stock(self, *, threshold: int, limit: int = 20) -> Sequence[Product]:
        stmt = (
            select(Product)
            .where(Product.stock_quantity <= threshold)
            .order_by(Product.stock_quantity.asc())
            .limit(limit)
        )
        return (await self.session.execute(stmt)).scalars().all()
