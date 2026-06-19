# Inventory & Order Management System — Backend

Production-ready FastAPI backend (Python 3.12, async SQLAlchemy 2.0, PostgreSQL, Alembic, Pydantic v2).

## Architecture (Clean / layered)

```
Router  →  Service (business rules + transaction)  →  Repository (data access)  →  Model  →  PostgreSQL
```

- **`app/api`** — HTTP routes + dependency injection (`deps.py`).
- **`app/services`** — business rules and transaction orchestration (owns commit/rollback).
- **`app/repositories`** — data access only (incl. `FOR UPDATE` row locking).
- **`app/models`** — SQLAlchemy ORM with DB-level constraints.
- **`app/schemas`** — Pydantic v2 DTOs (the trust boundary).
- **`app/exceptions`** — domain exception hierarchy + global handlers.

## Run locally with Docker (recommended)

From the repo root:

```bash
docker compose up --build
```

- API: http://localhost:8000/api/v1
- Swagger docs: http://localhost:8000/docs
- Health: http://localhost:8000/api/v1/health

Migrations run automatically on container start (`entrypoint.sh`).

## Run without Docker

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -e ".[dev]"
cp .env.example .env          # adjust DATABASE_URL
alembic upgrade head
uvicorn app.main:app --reload
```

## Migrations (Alembic)

```bash
alembic revision --autogenerate -m "describe change"   # then hand-review!
alembic upgrade head
alembic downgrade -1
```

## Tests

Requires a running Postgres (a separate test DB):

```bash
createdb ioms_test   # or set TEST_DATABASE_URL
cd backend
pytest                       # unit + integration
pytest tests/concurrency     # the oversell race test (the correctness gate)
```

## Key business guarantees

| Rule | Enforced by |
|------|-------------|
| SKU unique | DB `UNIQUE` + service pre-check (409) |
| Email unique | DB `UNIQUE` + service pre-check (409) |
| Price ≥ 0, Stock ≥ 0 | Pydantic + DB `CHECK` |
| Quantity > 0 | Pydantic + DB `CHECK` |
| No overselling | `SELECT ... FOR UPDATE` lock + DB `CHECK(stock >= 0)` backstop |
| Atomic order + stock decrement | single transaction in `OrderService.create_order` |
| Total computed server-side | `OrderService` (client never sends totals) |

## API endpoints

| Method | Route | Purpose |
|--------|-------|---------|
| GET | `/api/v1/health` | Liveness + DB readiness |
| POST/GET/PUT/DELETE | `/api/v1/products` | Product CRUD |
| POST/GET/DELETE | `/api/v1/customers` | Customer management |
| POST/GET/DELETE | `/api/v1/orders` | Order management (atomic) |
| GET | `/api/v1/dashboard/summary` | Dashboard metrics |

## Deployment

- **Backend → Render**: `render.yaml` blueprint at repo root (Docker runtime, managed Postgres, health check at `/api/v1/health`). `DATABASE_URL` is injected; the app normalizes it to the async driver automatically.
- Set `CORS_ORIGINS` to your frontend (Vercel) URL in the Render dashboard.
