from enum import StrEnum


class OrderStatus(StrEnum):
    PENDING = "pending"
    CONFIRMED = "confirmed"
    FULFILLED = "fulfilled"
    CANCELLED = "cancelled"


ORDER_STATUS_VALUES: tuple[str, ...] = tuple(s.value for s in OrderStatus)
