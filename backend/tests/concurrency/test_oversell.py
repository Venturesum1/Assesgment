import asyncio

import pytest


@pytest.mark.asyncio
async def test_concurrent_orders_never_oversell(client):
    """THE critical correctness test.

    With a product of stock=1, fire 20 concurrent identical orders.
    Exactly one must succeed (201); the rest must fail (409).
    Final stock must be exactly 0 and never negative.
    """
    cust = await client.post(
        "/api/v1/customers",
        json={"full_name": "Race", "email": "race@example.com"},
    )
    customer_id = cust.json()["id"]

    prod = await client.post(
        "/api/v1/products",
        json={"product_name": "Scarce", "sku": "RACE-1", "price": "9.99", "stock_quantity": 1},
    )
    product_id = prod.json()["id"]

    payload = {
        "customer_id": customer_id,
        "items": [{"product_id": product_id, "quantity": 1}],
    }

    responses = await asyncio.gather(
        *[client.post("/api/v1/orders", json=payload) for _ in range(20)],
        return_exceptions=True,
    )
    statuses = [r.status_code for r in responses if not isinstance(r, Exception)]

    assert statuses.count(201) == 1, f"expected exactly 1 success, got {statuses}"
    assert statuses.count(409) == len(statuses) - 1

    final = await client.get(f"/api/v1/products/{product_id}")
    assert final.json()["stock_quantity"] == 0
