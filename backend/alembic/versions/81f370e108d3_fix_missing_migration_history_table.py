"""Fix missing migration history table

Revision ID: 81f370e108d3
Revises: 7582178c7b30
Create Date: 2026-12-17 16:05:25.461928

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '81f370e108d3'
down_revision: Union[str, Sequence[str], None] = '7582178c7b30'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


# ==========================================
# CREATE MIGRATION HISTORY TABLE
# ==========================================

def upgrade() -> None:

    op.create_table(
        "migration_history",

        sa.Column(
            "id",
            sa.BigInteger(),
            sa.Identity(always=True),
            primary_key=True
        ),

        sa.Column(
            "from_version",
            sa.String(100),
            nullable=True
        ),

        sa.Column(
            "to_version",
            sa.String(100),
            nullable=True
        ),

        sa.Column(
            "migration_type",
            sa.String(20),
            nullable=False
        ),

        sa.Column(
            "migrated_at",
            sa.TIMESTAMP(timezone=True),
            server_default=sa.text("CURRENT_TIMESTAMP"),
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


# ==========================================
# REMOVE MIGRATION HISTORY TABLE
# ==========================================

def downgrade() -> None:

    op.drop_table(
        "migration_history",
        schema="public"
    )