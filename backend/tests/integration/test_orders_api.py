import pytest


async def _create_customer(client, email="a@example.com"):
    resp = await client.post(
        "/api/v1/customers",
        json={"full_name": "Alice", "email": email, "phone": "12345"},
    )
    assert resp.status_code == 201
    return resp.json()["id"]


async def _create_product(client, sku="SKU-1", stock=5, price="19.99"):
    resp = await client.post(
        "/api/v1/products",
        json={
            "product_name": "Widget",
            "sku": sku,
            "price": price,
            "stock_quantity": stock,
        },
    )
    assert resp.status_code == 201
    return resp.json()["id"]


@pytest.mark.asyncio
async def test_create_order_reduces_stock_and_computes_total(client):
    customer_id = await _create_customer(client, email="order@example.com")
    product_id = await _create_product(client, sku="ORD-1", stock=10, price="19.99")

    resp = await client.post(
        "/api/v1/orders",
        json={"customer_id": customer_id, "items": [{"product_id": product_id, "quantity": 2}]},
    )
    assert resp.status_code == 201
    body = resp.json()
    assert body["total_amount"] == "39.98"
    assert body["items"][0]["unit_price"] == "19.99"
    assert body["items"][0]["line_total"] == "39.98"

    # Stock reduced from 10 -> 8
    prod = await client.get(f"/api/v1/products/{product_id}")
    assert prod.json()["stock_quantity"] == 8


@pytest.mark.asyncio
async def test_order_rejected_when_insufficient_stock(client):
    customer_id = await _create_customer(client, email="low@example.com")
    product_id = await _create_product(client, sku="LOW-1", stock=1, price="5.00")

    resp = await client.post(
        "/api/v1/orders",
        json={"customer_id": customer_id, "items": [{"product_id": product_id, "quantity": 5}]},
    )
    assert resp.status_code == 409
    assert resp.json()["code"] == "INSUFFICIENT_INVENTORY"

    # Stock unchanged (rollback)
    prod = await client.get(f"/api/v1/products/{product_id}")
    assert prod.json()["stock_quantity"] == 1


@pytest.mark.asyncio
async def test_duplicate_sku_conflict(client):
    await _create_product(client, sku="DUP-1", stock=1)
    resp = await client.post(
        "/api/v1/products",
        json={"product_name": "X", "sku": "DUP-1", "price": "1.00", "stock_quantity": 1},
    )
    assert resp.status_code == 409
    assert resp.json()["code"] == "DUPLICATE_SKU"
