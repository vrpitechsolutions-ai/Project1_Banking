
"""add order and transaction foreign keys

Revision ID: e850bc65cccd
Revises: 4861253927fc
Create Date: 2026-12-21 15:20:46.168320

"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'e850bc65cccd'
down_revision: Union[str, Sequence[str], None] = '4861253927fc'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""

    # Add order_id to payment_transactions
    op.add_column(
        'payment_transactions',
        sa.Column('order_id', sa.BigInteger(), nullable=True)
    )

    # Link payment_transactions to orders
    op.create_foreign_key(
        'fk_payment_transactions_order_id_orders',
        'payment_transactions',
        'orders',
        ['order_id'],
        ['order_id']
    )

    # Add transaction_id to payment_switch_events
    op.add_column(
        'payment_switch_events',
        sa.Column('transaction_id', sa.BigInteger(), nullable=True)
    )

    # Link payment_switch_events to payment_transactions
    op.create_foreign_key(
        'fk_payment_switch_events_transaction_id_payment_transactions',
        'payment_switch_events',
        'payment_transactions',
        ['transaction_id'],
        ['transaction_id']
    )


def downgrade() -> None:
    """Downgrade schema."""

    # Remove transaction relationship first
    op.drop_constraint(
        'fk_payment_switch_events_transaction_id_payment_transactions',
        'payment_switch_events',
        type_='foreignkey'
    )

    op.drop_column(
        'payment_switch_events',
        'transaction_id'
    )

    # Remove order relationship
    op.drop_constraint(
        'fk_payment_transactions_order_id_orders',
        'payment_transactions',
        type_='foreignkey'
    )

    op.drop_column(
        'payment_transactions',
        'order_id'
    )
