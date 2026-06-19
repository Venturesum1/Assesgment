"""Import all models so that Base.metadata is fully populated.

Alembic's autogenerate and create_all rely on every model being imported.
Import this module wherever the complete metadata is required.
"""

from app.db.base import Base
from app.models.customer import Customer
from app.models.order import Order
from app.models.order_item import OrderItem
from app.models.product import Product

__all__ = ["Base", "Customer", "Order", "OrderItem", "Product"]
