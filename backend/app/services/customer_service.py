import uuid

from app.exceptions.domain import CustomerInUse, CustomerNotFound, DuplicateEmail
from app.models.customer import Customer
from app.repositories.customer_repo import CustomerRepository
from app.repositories.order_repo import OrderRepository
from app.schemas.common import Page
from app.schemas.customer import CustomerCreate, CustomerRead


class CustomerService:
    def __init__(self, repo: CustomerRepository, order_repo: OrderRepository) -> None:
        self.repo = repo
        self.order_repo = order_repo

    async def create(self, data: CustomerCreate) -> Customer:
        if await self.repo.get_by_email(data.email):
            raise DuplicateEmail(data.email)
        customer = Customer(**data.model_dump())
        await self.repo.add(customer)
        await self.repo.session.commit()
        await self.repo.session.refresh(customer)
        return customer

    async def get(self, customer_id: uuid.UUID) -> Customer:
        customer = await self.repo.get(customer_id)
        if customer is None:
            raise CustomerNotFound(customer_id)
        return customer

    async def list(
        self, *, search: str | None, limit: int, offset: int, page: int, size: int
    ) -> Page[CustomerRead]:
        items = await self.repo.search(search=search, limit=limit, offset=offset)
        total = await self.repo.count_search(search=search)
        return Page.build(
            items=[CustomerRead.model_validate(i) for i in items],
            total=total,
            page=page,
            size=size,
        )

    async def delete(self, customer_id: uuid.UUID) -> None:
        customer = await self.get(customer_id)
        if await self.order_repo.count_for_customer(customer_id) > 0:
            raise CustomerInUse(customer_id)
        await self.repo.delete(customer)
        await self.repo.session.commit()
