"""add products and inventory tables

Revision ID: b4549577cc56
Revises: 58db1e7e1a03
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "b4549577cc56"
down_revision: Union[str, Sequence[str], None] = "58db1e7e1a03"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "product_categories",
        sa.Column("category_id", sa.BigInteger(), sa.Identity(always=True), nullable=False),
        sa.Column("category_name", sa.String(100), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True),
                  server_default=sa.text("now()"), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True),
                  server_default=sa.text("now()"), nullable=False),
        sa.PrimaryKeyConstraint("category_id"),
        sa.UniqueConstraint("category_name"),
    )

    op.create_table(
        "products",
        sa.Column("product_id", sa.BigInteger(), sa.Identity(always=True), nullable=False),
        sa.Column("category_id", sa.BigInteger(), nullable=False),
        sa.Column("sku", sa.String(80), nullable=False),
        sa.Column("title", sa.String(200), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("image_url", sa.String(1024), nullable=False),
        sa.Column("mrp_inr", sa.Numeric(18, 2), nullable=False),
        sa.Column("price_inr", sa.Numeric(18, 2), nullable=False),
        sa.Column("stock_qty", sa.Integer(), server_default="0", nullable=False),
        sa.Column("avg_rating", sa.Numeric(3, 2), nullable=True),
        sa.Column("rating_count", sa.Integer(), server_default="0", nullable=False),
        sa.Column("emi_available", sa.Boolean(),
                  server_default=sa.text("false"), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True),
                  server_default=sa.text("now()"), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True),
                  server_default=sa.text("now()"), nullable=False),
        sa.CheckConstraint("avg_rating BETWEEN 0 AND 5"),
        sa.CheckConstraint("price_inr >= 0 AND mrp_inr >= price_inr"),
        sa.CheckConstraint("stock_qty >= 0 AND rating_count >= 0"),
        sa.ForeignKeyConstraint(["category_id"], ["product_categories.category_id"]),
        sa.PrimaryKeyConstraint("product_id"),
        sa.UniqueConstraint("sku"),
    )

    op.create_index("ix_products_category_id", "products", ["category_id"])

    op.create_table(
        "warehouses",
        sa.Column("warehouse_id", sa.BigInteger(), sa.Identity(always=True), nullable=False),
        sa.Column("warehouse_name", sa.String(150), nullable=False),
        sa.Column("city", sa.String(100), nullable=False),
        sa.Column("state", sa.String(100), nullable=False),
        sa.Column("pincode", sa.String(10), nullable=False),
        sa.Column("address", sa.Text(), nullable=True),
        sa.Column("status", sa.String(20),
                  server_default=sa.text("'ACTIVE'"), nullable=False),
        sa.Column("created_at", sa.DateTime(),
                  server_default=sa.text("CURRENT_TIMESTAMP"), nullable=True),
        sa.PrimaryKeyConstraint("warehouse_id"),
    )

    op.create_table(
        "inventory_stock",
        sa.Column("inventory_id", sa.BigInteger(), sa.Identity(always=True), nullable=False),
        sa.Column("product_id", sa.BigInteger(), nullable=False),
        sa.Column("warehouse_id", sa.BigInteger(), nullable=False),
        sa.Column("available_quantity", sa.BigInteger(),
                  server_default=sa.text("0"), nullable=False),
        sa.Column("reserved_quantity", sa.BigInteger(),
                  server_default=sa.text("0"), nullable=False),
        sa.Column("reorder_level", sa.BigInteger(),
                  server_default=sa.text("0"), nullable=False),
        sa.Column("updated_at", sa.DateTime(),
                  server_default=sa.text("CURRENT_TIMESTAMP"), nullable=True),
        sa.ForeignKeyConstraint(["product_id"], ["products.product_id"]),
        sa.ForeignKeyConstraint(["warehouse_id"], ["warehouses.warehouse_id"]),
        sa.PrimaryKeyConstraint("inventory_id"),
    )

    op.create_table(
        "product_pincode_serviceability",
        sa.Column("id", sa.BigInteger(), sa.Identity(always=True), nullable=False),
        sa.Column("product_id", sa.BigInteger(), nullable=False),
        sa.Column("pincode", sa.String(10), nullable=False),
        sa.Column("is_available", sa.Boolean(),
                  server_default=sa.text("true"), nullable=False),
        sa.Column("estimated_delivery_days", sa.BigInteger(), nullable=True),
        sa.Column("created_at", sa.DateTime(),
                  server_default=sa.text("CURRENT_TIMESTAMP"), nullable=True),
        sa.ForeignKeyConstraint(["product_id"], ["products.product_id"]),
        sa.PrimaryKeyConstraint("id"),
    )


def downgrade() -> None:
    op.drop_table("product_pincode_serviceability")
    op.drop_table("inventory_stock")
    op.drop_table("warehouses")
    op.drop_index("ix_products_category_id", table_name="products")
    op.drop_table("products")
    op.drop_table("product_categories")
