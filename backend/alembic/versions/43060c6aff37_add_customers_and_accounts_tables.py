
"""add customers and accounts tables

Revision ID: 43060c6aff37
Revises: b4549577cc56
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = '43060c6aff37'
down_revision: Union[str, Sequence[str], None] = 'b4549577cc56'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. Customers
    op.create_table(
        'customers',
        sa.Column('customer_id', sa.BigInteger(), sa.Identity(always=True), nullable=False),
        sa.Column('customer_code', sa.String(30), nullable=False),
        sa.Column('full_name', sa.String(150), nullable=False),
        sa.Column('email', sa.String(150), nullable=True),
        sa.Column('mobile_number', sa.String(15), nullable=False),
        sa.Column('customer_tier', sa.String(30), server_default=sa.text("'SILVER'"), nullable=False),
        sa.Column('customer_status', sa.String(20), server_default=sa.text("'ACTIVE'"), nullable=False),
        sa.Column('registered_at', sa.DateTime(), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=True),
        sa.Column('created_at', sa.DateTime(), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=True),
        sa.Column('updated_at', sa.DateTime(), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=True),
        sa.PrimaryKeyConstraint('customer_id'),
        sa.UniqueConstraint('customer_code')
    )

    # 2. Customer addresses
    op.create_table(
        'customer_addresses',
        sa.Column('address_id', sa.BigInteger(), sa.Identity(always=True), nullable=False),
        sa.Column('customer_id', sa.BigInteger(), nullable=False),
        sa.Column('address_type', sa.String(20), server_default=sa.text("'DELIVERY'"), nullable=False),
        sa.Column('address_line1', sa.String(200), nullable=False),
        sa.Column('address_line2', sa.String(200), nullable=True),
        sa.Column('landmark', sa.String(150), nullable=True),
        sa.Column('city', sa.String(100), nullable=False),
        sa.Column('state', sa.String(100), nullable=False),
        sa.Column('pincode', sa.String(10), nullable=False),
        sa.Column('country', sa.String(100), server_default=sa.text("'India'"), nullable=False),
        sa.Column('is_default', sa.Boolean(), server_default=sa.text('false'), nullable=False),
        sa.Column('created_at', sa.DateTime(), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=True),
        sa.Column('updated_at', sa.DateTime(), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=True),
        sa.ForeignKeyConstraint(['customer_id'], ['customers.customer_id']),
        sa.PrimaryKeyConstraint('address_id')
    )

    # 3. Customer KYC
    op.create_table(
        'customer_kyc',
        sa.Column('kyc_id', sa.BigInteger(), sa.Identity(always=True), nullable=False),
        sa.Column('customer_id', sa.BigInteger(), nullable=False),
        sa.Column('document_type', sa.String(20), nullable=False),
        sa.Column('masked_document_number', sa.String(30), nullable=True),
        sa.Column('verification_status', sa.String(20), server_default=sa.text("'PENDING'"), nullable=False),
        sa.Column('verification_reference', sa.String(100), nullable=True),
        sa.Column('verified_at', sa.DateTime(), nullable=True),
        sa.Column('created_at', sa.DateTime(), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=True),
        sa.Column('updated_at', sa.DateTime(), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=True),
        sa.ForeignKeyConstraint(['customer_id'], ['customers.customer_id']),
        sa.PrimaryKeyConstraint('kyc_id')
    )


def downgrade() -> None:
    op.drop_table('customer_kyc')
    op.drop_table('customer_addresses')
    op.drop_table('customers')
