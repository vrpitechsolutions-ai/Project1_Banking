
"""add orders and fulfillment tables

Revision ID: 46cc7be291a6
Revises: 75575e9e678d
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = '46cc7be291a6'
down_revision: Union[str, Sequence[str], None] = '75575e9e678d'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        'orders',
        sa.Column('order_id', sa.BigInteger(), sa.Identity(always=True), nullable=False),
        sa.Column('customer_id', sa.BigInteger(), nullable=False),
        sa.Column('order_number', sa.String(length=50), nullable=False),
        sa.Column('order_channel', sa.String(length=50), nullable=False),
        sa.Column('order_status', sa.String(length=30), server_default=sa.text("'PLACED'"), nullable=False),
        sa.Column('payment_status', sa.String(length=30), server_default=sa.text("'PENDING'"), nullable=False),
        sa.Column('subtotal', sa.Numeric(15, 2), nullable=False),
        sa.Column('tax_amount', sa.Numeric(15, 2), server_default=sa.text('0'), nullable=False),
        sa.Column('discount_amount', sa.Numeric(15, 2), server_default=sa.text('0'), nullable=False),
        sa.Column('total_amount', sa.Numeric(15, 2), nullable=False),
        sa.Column('currency', sa.String(length=3), server_default=sa.text("'INR'"), nullable=False),
        sa.Column('placed_at', sa.DateTime(), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=True),
        sa.Column('created_at', sa.DateTime(), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=True),
        sa.Column('updated_at', sa.DateTime(), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=True),
        sa.ForeignKeyConstraint(['customer_id'], ['customers.customer_id']),
        sa.PrimaryKeyConstraint('order_id'),
        sa.UniqueConstraint('order_number')
    )

    op.create_table(
        'order_fulfillments',
        sa.Column('fulfillment_id', sa.BigInteger(), sa.Identity(always=True), nullable=False),
        sa.Column('order_id', sa.BigInteger(), nullable=False),
        sa.Column('warehouse_id', sa.BigInteger(), nullable=False),
        sa.Column('fulfillment_reference', sa.String(length=100), nullable=False),
        sa.Column('courier_name', sa.String(length=100), nullable=True),
        sa.Column('tracking_number', sa.String(length=100), nullable=True),
        sa.Column('fulfillment_status', sa.String(length=30), server_default=sa.text("'PENDING'"), nullable=False),
        sa.Column('shipped_at', sa.DateTime(), nullable=True),
        sa.Column('expected_delivery_at', sa.DateTime(), nullable=True),
        sa.Column('delivered_at', sa.DateTime(), nullable=True),
        sa.Column('delivery_notes', sa.String(length=500), nullable=True),
        sa.Column('created_at', sa.DateTime(), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=True),
        sa.Column('updated_at', sa.DateTime(), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=True),
        sa.ForeignKeyConstraint(['order_id'], ['orders.order_id']),
        sa.ForeignKeyConstraint(['warehouse_id'], ['warehouses.warehouse_id']),
        sa.PrimaryKeyConstraint('fulfillment_id'),
        sa.UniqueConstraint('fulfillment_reference')
    )

    op.create_table(
        'order_items',
        sa.Column('order_item_id', sa.BigInteger(), sa.Identity(always=True), nullable=False),
        sa.Column('order_id', sa.BigInteger(), nullable=False),
        sa.Column('product_id', sa.BigInteger(), nullable=False),
        sa.Column('quantity', sa.BigInteger(), nullable=False),
        sa.Column('unit_price', sa.Numeric(12, 2), nullable=False),
        sa.Column('gst_rate', sa.Numeric(5, 2), server_default=sa.text('0'), nullable=False),
        sa.Column('discount_amount', sa.Numeric(12, 2), server_default=sa.text('0'), nullable=False),
        sa.Column('line_total', sa.Numeric(15, 2), nullable=False),
        sa.Column('created_at', sa.DateTime(), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=True),
        sa.ForeignKeyConstraint(['order_id'], ['orders.order_id']),
        sa.ForeignKeyConstraint(['product_id'], ['products.product_id']),
        sa.PrimaryKeyConstraint('order_item_id')
    )


def downgrade() -> None:
    op.drop_table('order_items')
    op.drop_table('order_fulfillments')
    op.drop_table('orders')
