"""add product description

Revision ID: 0002_add_desc
Revises: 0001_initial
Create Date: 2026-06-19
"""
from alembic import op
import sqlalchemy as sa

revision = "0002_add_desc"
down_revision = "0001_initial"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "products",
        sa.Column("description", sa.String(1000), nullable=True),
    )


def downgrade() -> None:
    op.drop_column("products", "description")
