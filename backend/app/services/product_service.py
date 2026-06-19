import uuid

from app.exceptions.domain import DuplicateSKU, ProductInUse, ProductNotFound
from app.models.product import Product
from app.repositories.order_repo import OrderRepository
from app.repositories.product_repo import ProductRepository
from app.schemas.common import Page
from app.schemas.product import ProductCreate, ProductRead, ProductUpdate


class ProductService:
    def __init__(self, repo: ProductRepository, order_repo: OrderRepository) -> None:
        self.repo = repo
        self.order_repo = order_repo

    async def create(self, data: ProductCreate) -> Product:
        if await self.repo.get_by_sku(data.sku):
            raise DuplicateSKU(data.sku)
        product = Product(**data.model_dump())
        await self.repo.add(product)
        await self.repo.session.commit()
        await self.repo.session.refresh(product)
        return product

    async def get(self, product_id: uuid.UUID) -> Product:
        product = await self.repo.get(product_id)
        if product is None:
            raise ProductNotFound(product_id)
        return product

    async def list(
        self, *, search: str | None, limit: int, offset: int, page: int, size: int
    ) -> Page[ProductRead]:
        items = await self.repo.search(search=search, limit=limit, offset=offset)
        total = await self.repo.count_search(search=search)
        return Page.build(
            items=[ProductRead.model_validate(i) for i in items],
            total=total,
            page=page,
            size=size,
        )

    async def update(self, product_id: uuid.UUID, data: ProductUpdate) -> Product:
        product = await self.get(product_id)
        for field, value in data.model_dump(exclude_unset=True).items():
            setattr(product, field, value)
        await self.repo.session.commit()
        await self.repo.session.refresh(product)
        return product

    async def delete(self, product_id: uuid.UUID) -> None:
        product = await self.get(product_id)
        if await self.order_repo.count_items_for_product(product_id) > 0:
            raise ProductInUse(product_id)
        await self.repo.delete(product)
        await self.repo.session.commit()
