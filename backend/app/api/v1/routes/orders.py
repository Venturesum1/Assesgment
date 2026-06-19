import uuid

from fastapi import APIRouter, Query, status

from app.api.deps import OrderServiceDep, PaginationDep
from app.schemas.common import Page
from app.schemas.order import OrderCreate, OrderRead

router = APIRouter(prefix="/orders", tags=["orders"])


@router.post("", response_model=OrderRead, status_code=status.HTTP_201_CREATED)
async def create_order(data: OrderCreate, svc: OrderServiceDep) -> OrderRead:
    order = await svc.create_order(data)
    return OrderRead.model_validate(order)


@router.get("", response_model=Page[OrderRead])
async def list_orders(
    svc: OrderServiceDep,
    pg: PaginationDep,
    customer_id: uuid.UUID | None = Query(default=None),
    status_filter: str | None = Query(default=None, alias="status"),
) -> Page[OrderRead]:
    return await svc.list(**pg, customer_id=customer_id, status=status_filter)


@router.get("/{order_id}", response_model=OrderRead)
async def get_order(order_id: uuid.UUID, svc: OrderServiceDep) -> OrderRead:
    order = await svc.get(order_id)
    return OrderRead.model_validate(order)


@router.delete("/{order_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_order(order_id: uuid.UUID, svc: OrderServiceDep) -> None:
    await svc.delete(order_id)
