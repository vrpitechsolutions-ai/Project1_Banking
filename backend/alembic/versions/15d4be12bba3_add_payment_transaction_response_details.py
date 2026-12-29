
"""add payment transaction response details

Revision ID: 15d4be12bba3
Revises: e850bc65cccd
Create Date: 2026-12-22 09:04:32.958612
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


revision: str = '15d4be12bba3'
down_revision: Union[str, Sequence[str], None] = 'e850bc65cccd'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        'payment_transactions',
        sa.Column('payment_method', sa.String(length=50), nullable=True)
    )

    op.add_column(
        'payment_transactions',
        sa.Column('bank_response_code', sa.String(length=30), nullable=True)
    )

    op.add_column(
        'payment_transactions',
        sa.Column('latency_ms', sa.Integer(), nullable=True)
    )

    op.add_column(
        'payment_transactions',
        sa.Column(
            'response_details',
            postgresql.JSONB(astext_type=sa.Text()),
            nullable=True
        )
    )


def downgrade() -> None:
    op.drop_column('payment_transactions', 'response_details')
    op.drop_column('payment_transactions', 'latency_ms')
    op.drop_column('payment_transactions', 'bank_response_code')
    op.drop_column('payment_transactions', 'payment_method')
