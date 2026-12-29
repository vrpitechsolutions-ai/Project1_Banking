
"""add products and inventory tables

Revision ID: b4549577cc56
Revises: 58db1e7e1a03
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = 'b4549577cc56'
down_revision: Union[str, Sequence[str], None] = '58db1e7e1a03'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. Product categories
    op.create_table(
        'product_categories',
        sa.Column('category_id', sa.BigInteger(), sa.Identity(always=True), nullable=False),
        sa.Column('category_name', sa.String(100), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('parent_category_id', sa.BigInteger(), nullable=True),
        sa.Column('created_at', sa.DateTime(), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=True),
        sa.Column('updated_at', sa.DateTime(), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=True),
        sa.ForeignKeyConstraint(
            ['parent_category_id'],
            ['product_categories.category_id']
        ),
        sa.PrimaryKeyConstraint('category_id'),
        sa.UniqueConstraint('category_name')
    )

    # 2. Products
    op.create_table(
        'products',
        sa.Column('product_id', sa.BigInteger(), sa.Identity(always=True), nullable=False),
        sa.Column('category_id', sa.BigInteger(), nullable=False),
        sa.Column('product_name', sa.String(150), nullable=False),
        sa.Column('sku', sa.String(50), nullable=False),
        sa.Column('brand', sa.String(100), nullable=True),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('base_price', sa.Numeric(12, 2), nullable=False),
        sa.Column('gst_rate', sa.Numeric(5, 2), server_default=sa.text('0'), nullable=False),
        sa.Column('status', sa.String(20), server_default=sa.text("'ACTIVE'"), nullable=False),
        sa.Column('created_at', sa.DateTime(), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=True),
        sa.Column('updated_at', sa.DateTime(), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=True),
        sa.ForeignKeyConstraint(['category_id'], ['product_categories.category_id']),
        sa.PrimaryKeyConstraint('product_id'),
        sa.UniqueConstraint('sku')
    )

    # 3. Warehouses
    op.create_table(
        'warehouses',
        sa.Column('warehouse_id', sa.BigInteger(), sa.Identity(always=True), nullable=False),
        sa.Column('warehouse_name', sa.String(150), nullable=False),
        sa.Column('city', sa.String(100), nullable=False),
        sa.Column('state', sa.String(100), nullable=False),
        sa.Column('pincode', sa.String(10), nullable=False),
        sa.Column('address', sa.Text(), nullable=True),
        sa.Column('status', sa.String(20), server_default=sa.text("'ACTIVE'"), nullable=False),
        sa.Column('created_at', sa.DateTime(), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=True),
        sa.PrimaryKeyConstraint('warehouse_id')
    )

    # 4. Inventory stock
    op.create_table(
        'inventory_stock',
        sa.Column('inventory_id', sa.BigInteger(), sa.Identity(always=True), nullable=False),
        sa.Column('product_id', sa.BigInteger(), nullable=False),
        sa.Column('warehouse_id', sa.BigInteger(), nullable=False),
        sa.Column('available_quantity', sa.BigInteger(), server_default=sa.text('0'), nullable=False),
        sa.Column('reserved_quantity', sa.BigInteger(), server_default=sa.text('0'), nullable=False),
        sa.Column('reorder_level', sa.BigInteger(), server_default=sa.text('0'), nullable=False),
        sa.Column('updated_at', sa.DateTime(), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=True),
        sa.ForeignKeyConstraint(['product_id'], ['products.product_id']),
        sa.ForeignKeyConstraint(['warehouse_id'], ['warehouses.warehouse_id']),
        sa.PrimaryKeyConstraint('inventory_id')
    )

    # 5. Product pincode serviceability
    op.create_table(
        'product_pincode_serviceability',
        sa.Column('id', sa.BigInteger(), sa.Identity(always=True), nullable=False),
        sa.Column('product_id', sa.BigInteger(), nullable=False),
        sa.Column('pincode', sa.String(10), nullable=False),
        sa.Column('is_available', sa.Boolean(), server_default=sa.text('true'), nullable=False),
        sa.Column('estimated_delivery_days', sa.BigInteger(), nullable=True),
        sa.Column('created_at', sa.DateTime(), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=True),
        sa.ForeignKeyConstraint(['product_id'], ['products.product_id']),
        sa.PrimaryKeyConstraint('id')
    )


def downgrade() -> None:
    op.drop_table('product_pincode_serviceability')
    op.drop_table('inventory_stock')
    op.drop_table('products')
    op.drop_table('warehouses')
    op.drop_table('product_categories')
