from typing import Annotated

from fastapi import Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_session
from app.repositories.customer_repo import CustomerRepository
from app.repositories.order_repo import OrderRepository
from app.repositories.product_repo import ProductRepository
from app.services.customer_service import CustomerService
from app.services.dashboard_service import DashboardService
from app.services.order_service import OrderService
from app.services.product_service import ProductService

SessionDep = Annotated[AsyncSession, Depends(get_session)]


def pagination_params(
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
) -> dict:
    return {
        "limit": size,
        "offset": (page - 1) * size,
        "page": page,
        "size": size,
    }


PaginationDep = Annotated[dict, Depends(pagination_params)]


def get_product_service(session: SessionDep) -> ProductService:
    return ProductService(ProductRepository(session), OrderRepository(session))


def get_customer_service(session: SessionDep) -> CustomerService:
    return CustomerService(CustomerRepository(session), OrderRepository(session))


def get_order_service(session: SessionDep) -> OrderService:
    return OrderService(
        ProductRepository(session),
        CustomerRepository(session),
        OrderRepository(session),
    )


def get_dashboard_service(session: SessionDep) -> DashboardService:
    return DashboardService(session)


ProductServiceDep = Annotated[ProductService, Depends(get_product_service)]
CustomerServiceDep = Annotated[CustomerService, Depends(get_customer_service)]
OrderServiceDep = Annotated[OrderService, Depends(get_order_service)]
DashboardServiceDep = Annotated[DashboardService, Depends(get_dashboard_service)]
