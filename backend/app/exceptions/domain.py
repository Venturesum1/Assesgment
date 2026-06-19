import uuid


class DomainError(Exception):
    """Base domain error. Carries a stable machine-readable `code` and HTTP status."""

    status_code: int = 500
    code: str = "INTERNAL_ERROR"

    def __init__(self, detail: str | None = None) -> None:
        self.detail = detail or (self.__class__.__doc__ or "Error").strip()
        super().__init__(self.detail)


class NotFoundError(DomainError):
    status_code = 404
    code = "NOT_FOUND"


class ConflictError(DomainError):
    status_code = 409
    code = "CONFLICT"


class ValidationError(DomainError):
    status_code = 422
    code = "VALIDATION_ERROR"


# ---------------- concrete errors ----------------
class ProductNotFound(NotFoundError):
    code = "PRODUCT_NOT_FOUND"

    def __init__(self, product_id: uuid.UUID) -> None:
        super().__init__(f"Product {product_id} not found.")


class CustomerNotFound(NotFoundError):
    code = "CUSTOMER_NOT_FOUND"

    def __init__(self, customer_id: uuid.UUID) -> None:
        super().__init__(f"Customer {customer_id} not found.")


class OrderNotFound(NotFoundError):
    code = "ORDER_NOT_FOUND"

    def __init__(self, order_id: uuid.UUID) -> None:
        super().__init__(f"Order {order_id} not found.")


class DuplicateSKU(ConflictError):
    code = "DUPLICATE_SKU"

    def __init__(self, sku: str) -> None:
        super().__init__(f"SKU '{sku}' already exists.")


class DuplicateEmail(ConflictError):
    code = "DUPLICATE_EMAIL"

    def __init__(self, email: str) -> None:
        super().__init__(f"Email '{email}' already exists.")


class ProductInUse(ConflictError):
    code = "PRODUCT_IN_USE"

    def __init__(self, product_id: uuid.UUID) -> None:
        super().__init__(f"Product {product_id} is referenced by orders and cannot be deleted.")


class CustomerInUse(ConflictError):
    code = "CUSTOMER_IN_USE"

    def __init__(self, customer_id: uuid.UUID) -> None:
        super().__init__(f"Customer {customer_id} has orders and cannot be deleted.")


class InsufficientInventory(ConflictError):
    code = "INSUFFICIENT_INVENTORY"

    def __init__(
        self,
        product_id: uuid.UUID | None = None,
        requested: int | None = None,
        available: int | None = None,
    ) -> None:
        if product_id is not None:
            msg = (
                f"Insufficient stock for product {product_id}: "
                f"requested {requested}, available {available}."
            )
        else:
            msg = "Insufficient inventory to fulfill the order."
        super().__init__(msg)

    @classmethod
    def from_integrity(cls) -> "InsufficientInventory":
        return cls()


class InvalidOrder(ValidationError):
    code = "INVALID_ORDER"


class DatabaseError(DomainError):
    code = "DATABASE_ERROR"
    status_code = 500
