from collections.abc import Sequence

from sqlalchemy import func, select

from app.models.customer import Customer
from app.repositories.base import BaseRepository


class CustomerRepository(BaseRepository[Customer]):
    model = Customer

    async def get_by_email(self, email: str) -> Customer | None:
        stmt = select(Customer).where(Customer.email == email.lower())
        return (await self.session.execute(stmt)).scalar_one_or_none()

    async def search(
        self, *, search: str | None, limit: int, offset: int
    ) -> Sequence[Customer]:
        stmt = select(Customer)
        if search:
            stmt = stmt.where(Customer.full_name.ilike(f"%{search}%"))
        stmt = stmt.order_by(Customer.created_at.desc()).limit(limit).offset(offset)
        return (await self.session.execute(stmt)).scalars().all()

    async def count_search(self, *, search: str | None) -> int:
        stmt = select(func.count()).select_from(Customer)
        if search:
            stmt = stmt.where(Customer.full_name.ilike(f"%{search}%"))
        return (await self.session.execute(stmt)).scalar_one()
