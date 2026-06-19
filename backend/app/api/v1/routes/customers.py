import uuid

from fastapi import APIRouter, Query, status

from app.api.deps import CustomerServiceDep, PaginationDep
from app.schemas.common import Page
from app.schemas.customer import CustomerCreate, CustomerRead

router = APIRouter(prefix="/customers", tags=["customers"])


@router.post("", response_model=CustomerRead, status_code=status.HTTP_201_CREATED)
async def create_customer(
    data: CustomerCreate, svc: CustomerServiceDep
) -> CustomerRead:
    customer = await svc.create(data)
    return CustomerRead.model_validate(customer)


@router.get("", response_model=Page[CustomerRead])
async def list_customers(
    svc: CustomerServiceDep,
    pg: PaginationDep,
    search: str | None = Query(default=None),
) -> Page[CustomerRead]:
    return await svc.list(search=search, **pg)


@router.get("/{customer_id}", response_model=CustomerRead)
async def get_customer(customer_id: uuid.UUID, svc: CustomerServiceDep) -> CustomerRead:
    customer = await svc.get(customer_id)
    return CustomerRead.model_validate(customer)


@router.delete("/{customer_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_customer(customer_id: uuid.UUID, svc: CustomerServiceDep) -> None:
    await svc.delete(customer_id)
