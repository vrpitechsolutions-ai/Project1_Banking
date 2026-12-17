"""Create migration history table

Revision ID: f1ace5074887
Revises: b7c0e2f95513
Create Date: 2026-12-17 15:53:45.967885

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'f1ace5074887'
down_revision: Union[str, Sequence[str], None] = 'b7c0e2f95513'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:

    op.create_table(
        "migration_history",

        sa.Column(
            "id",
            sa.BigInteger(),
            sa.Identity(),
            primary_key=True
        ),

        sa.Column(
            "from_version",
            sa.Text(),
            nullable=True
        ),

        sa.Column(
            "to_version",
            sa.Text(),
            nullable=True
        ),

        sa.Column(
            "migration_type",
            sa.String(10),
            nullable=False
        ),

        sa.Column(
            "migrated_at",
            sa.TIMESTAMP(timezone=True),
            server_default=sa.text("clock_timestamp()"),
            nullable=False
        ),

        sa.Column(
            "created_at",
            sa.TIMESTAMP(timezone=True),
            server_default=sa.text("clock_timestamp()"),
            nullable=False
        ),

        sa.Column(
            "updated_at",
            sa.TIMESTAMP(timezone=True),
            server_default=sa.text("clock_timestamp()"),
            nullable=False
        ),

        schema="public"
    )


def downgrade() -> None:

    op.drop_table(
        "migration_history",
        schema="public"
    )
