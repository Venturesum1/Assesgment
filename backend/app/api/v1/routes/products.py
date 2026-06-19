import uuid

from fastapi import APIRouter, Query, status

from app.api.deps import PaginationDep, ProductServiceDep
from app.schemas.common import Page
from app.schemas.product import ProductCreate, ProductRead, ProductUpdate

router = APIRouter(prefix="/products", tags=["products"])


@router.post("", response_model=ProductRead, status_code=status.HTTP_201_CREATED)
async def create_product(data: ProductCreate, svc: ProductServiceDep) -> ProductRead:
    product = await svc.create(data)
    return ProductRead.model_validate(product)


@router.get("", response_model=Page[ProductRead])
async def list_products(
    svc: ProductServiceDep,
    pg: PaginationDep,
    search: str | None = Query(default=None),
) -> Page[ProductRead]:
    return await svc.list(search=search, **pg)


@router.get("/{product_id}", response_model=ProductRead)
async def get_product(product_id: uuid.UUID, svc: ProductServiceDep) -> ProductRead:
    product = await svc.get(product_id)
    return ProductRead.model_validate(product)


@router.put("/{product_id}", response_model=ProductRead)
async def update_product(
    product_id: uuid.UUID, data: ProductUpdate, svc: ProductServiceDep
) -> ProductRead:
    product = await svc.update(product_id, data)
    return ProductRead.model_validate(product)


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_product(product_id: uuid.UUID, svc: ProductServiceDep) -> None:
    await svc.delete(product_id)
