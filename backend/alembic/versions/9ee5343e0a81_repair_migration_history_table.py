"""Repair migration history table

Revision ID: 9ee5343e0a81
Revises: 81f370e108d3
Create Date: 2026-12-17 16:25:29.584023

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '9ee5343e0a81'
down_revision: Union[str, Sequence[str], None] = '81f370e108d3'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:

    connection = op.get_bind()
    inspector = sa.inspect(connection)

    if inspector.has_table("migration_history", schema="public"):
        return

    op.create_table(
        "migration_history",

        sa.Column(
            "id",
            sa.BigInteger(),
            sa.Identity(always=True),
            primary_key=True
        ),

        sa.Column("from_version", sa.Text(), nullable=True),

        sa.Column("to_version", sa.Text(), nullable=True),

        sa.Column("migration_type", sa.String(20), nullable=False),

        sa.Column(
            "migrated_at",
            sa.TIMESTAMP(timezone=True),
            server_default=sa.text("clock_timestamp()"),
            nullable=False
        ),

        sa.Column(
            "created_at",
            sa.TIMESTAMP(timezone=True),
            server_default=sa.text("CURRENT_TIMESTAMP"),
            nullable=False
        ),

        sa.Column(
            "updated_at",
            sa.TIMESTAMP(timezone=True),
            server_default=sa.text("CURRENT_TIMESTAMP"),
            nullable=False
        ),

        sa.CheckConstraint(
            "migration_type IN ('UPGRADE', 'DOWNGRADE')",
            name="chk_migration_type"
        ),

        schema="public"
    )


def downgrade() -> None:
    # Preserve existing migration history
    pass