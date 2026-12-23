
"""add payment gateway rails tables

Revision ID: 75575e9e678d
Revises: 43060c6aff37
Create Date: 2026-12-21 09:28:20.179504
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = '75575e9e678d'
down_revision: Union[str, Sequence[str], None] = '43060c6aff37'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        'payment_rails',
        sa.Column('rail_id', sa.BigInteger(), sa.Identity(always=True), nullable=False),
        sa.Column('rail_code', sa.String(length=30), nullable=False),
        sa.Column('rail_name', sa.String(length=100), nullable=False),
        sa.Column('rail_type', sa.String(length=50), nullable=False),
        sa.Column('status', sa.String(length=20), server_default=sa.text("'ACTIVE'"), nullable=False),
        sa.Column('success_rate', sa.Numeric(5, 2), nullable=True),
        sa.Column('average_latency_ms', sa.Integer(), nullable=True),
        sa.Column('peak_tps', sa.Integer(), nullable=True),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=True),
        sa.Column('updated_at', sa.DateTime(), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=True),
        sa.PrimaryKeyConstraint('rail_id'),
        sa.UniqueConstraint('rail_code')
    )

    op.create_table(
        'payment_gateways',
        sa.Column('gateway_id', sa.BigInteger(), sa.Identity(always=True), nullable=False),
        sa.Column('rail_id', sa.BigInteger(), nullable=False),
        sa.Column('gateway_code', sa.String(length=50), nullable=False),
        sa.Column('gateway_name', sa.String(length=150), nullable=False),
        sa.Column('provider_name', sa.String(length=150), nullable=True),
        sa.Column('gateway_status', sa.String(length=20), server_default=sa.text("'ACTIVE'"), nullable=False),
        sa.Column('endpoint_url', sa.Text(), nullable=True),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=True),
        sa.Column('updated_at', sa.DateTime(), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=True),
        sa.ForeignKeyConstraint(['rail_id'], ['payment_rails.rail_id']),
        sa.PrimaryKeyConstraint('gateway_id'),
        sa.UniqueConstraint('gateway_code')
    )

    op.create_table(
        'payment_rail_metrics',
        sa.Column('metric_id', sa.BigInteger(), sa.Identity(always=True), nullable=False),
        sa.Column('rail_id', sa.BigInteger(), nullable=False),
        sa.Column('success_rate', sa.Numeric(5, 2), nullable=True),
        sa.Column('average_latency_ms', sa.Integer(), nullable=True),
        sa.Column('peak_tps', sa.Integer(), nullable=True),
        sa.Column('transaction_count', sa.BigInteger(), nullable=True),
        sa.Column('transaction_volume', sa.Numeric(18, 2), nullable=True),
        sa.Column('recorded_at', sa.DateTime(), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=False),
        sa.ForeignKeyConstraint(['rail_id'], ['payment_rails.rail_id']),
        sa.PrimaryKeyConstraint('metric_id')
    )

    op.create_table(
        'payment_switch_events',
        sa.Column('event_id', sa.BigInteger(), sa.Identity(always=True), nullable=False),
        sa.Column('rail_id', sa.BigInteger(), nullable=False),
        sa.Column('gateway_id', sa.BigInteger(), nullable=True),
        sa.Column('event_type', sa.String(length=50), nullable=False),
        sa.Column('severity', sa.String(length=20), server_default=sa.text("'INFO'"), nullable=False),
        sa.Column('event_message', sa.Text(), nullable=False),
        sa.Column('latency_ms', sa.Integer(), nullable=True),
        sa.Column('event_status', sa.String(length=30), server_default=sa.text("'OPEN'"), nullable=False),
        sa.Column('occurred_at', sa.DateTime(), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=True),
        sa.Column('resolved_at', sa.DateTime(), nullable=True),
        sa.ForeignKeyConstraint(['gateway_id'], ['payment_gateways.gateway_id']),
        sa.ForeignKeyConstraint(['rail_id'], ['payment_rails.rail_id']),
        sa.PrimaryKeyConstraint('event_id')
    )

    op.create_table(
        'payment_transactions',
        sa.Column('transaction_id', sa.BigInteger(), sa.Identity(always=True), nullable=False),
        sa.Column('gateway_id', sa.BigInteger(), nullable=False),
        sa.Column('transaction_reference', sa.String(length=100), nullable=False),
        sa.Column('rrn', sa.String(length=30), nullable=True),
        sa.Column('merchant_reference', sa.String(length=100), nullable=True),
        sa.Column('amount', sa.Numeric(15, 2), nullable=False),
        sa.Column('currency', sa.String(length=3), server_default=sa.text("'INR'"), nullable=False),
        sa.Column('transaction_status', sa.String(length=30), server_default=sa.text("'PENDING'"), nullable=False),
        sa.Column('failure_reason', sa.Text(), nullable=True),
        sa.Column('initiated_at', sa.DateTime(), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=True),
        sa.Column('completed_at', sa.DateTime(), nullable=True),
        sa.ForeignKeyConstraint(['gateway_id'], ['payment_gateways.gateway_id']),
        sa.PrimaryKeyConstraint('transaction_id'),
        sa.UniqueConstraint('transaction_reference')
    )

    op.create_table(
        'payment_settlements',
        sa.Column('settlement_id', sa.BigInteger(), sa.Identity(always=True), nullable=False),
        sa.Column('transaction_id', sa.BigInteger(), nullable=False),
        sa.Column('settlement_reference', sa.String(length=100), nullable=False),
        sa.Column('settlement_amount', sa.Numeric(15, 2), nullable=False),
        sa.Column('settlement_status', sa.String(length=30), server_default=sa.text("'PENDING'"), nullable=False),
        sa.Column('reconciliation_status', sa.String(length=30), server_default=sa.text("'PENDING'"), nullable=False),
        sa.Column('scheduled_at', sa.DateTime(), nullable=True),
        sa.Column('settled_at', sa.DateTime(), nullable=True),
        sa.Column('settlement_sla_minutes', sa.Integer(), nullable=True),
        sa.Column('remarks', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=True),
        sa.Column('updated_at', sa.DateTime(), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=True),
        sa.ForeignKeyConstraint(['transaction_id'], ['payment_transactions.transaction_id']),
        sa.PrimaryKeyConstraint('settlement_id'),
        sa.UniqueConstraint('settlement_reference')
    )


def downgrade() -> None:
    op.drop_table('payment_settlements')
    op.drop_table('payment_transactions')
    op.drop_table('payment_switch_events')
    op.drop_table('payment_rail_metrics')
    op.drop_table('payment_gateways')
    op.drop_table('payment_rails')
