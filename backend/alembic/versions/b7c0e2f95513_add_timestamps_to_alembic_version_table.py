"""Add timestamps to alembic version table

Revision ID: b7c0e2f95513
Revises: 62d69f07ba13
Create Date: 2026-12-17 15:47:58.616672

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'b7c0e2f95513'
down_revision: Union[str, Sequence[str], None] = '62d69f07ba13'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "alembic_version",
        sa.Column(
            "created_at",
            sa.TIMESTAMP(timezone=True),
            server_default=sa.text("CURRENT_TIMESTAMP"),
            nullable=False
        )
    )

    op.add_column(
        "alembic_version",
        sa.Column(
            "updated_at",
            sa.TIMESTAMP(timezone=True),
            server_default=sa.text("CURRENT_TIMESTAMP"),
            nullable=False
        )
    )

    op.execute("""
        CREATE FUNCTION public.update_alembic_timestamp()
        RETURNS TRIGGER AS $$
        BEGIN
            NEW.updated_at = CURRENT_TIMESTAMP;
            RETURN NEW;
        END;
        $$ LANGUAGE plpgsql;
    """)

    op.execute("""
        CREATE TRIGGER trg_alembic_updated_at
        BEFORE UPDATE ON public.alembic_version
        FOR EACH ROW
        EXECUTE FUNCTION public.update_alembic_timestamp();
    """)


def downgrade() -> None:
    op.execute("""
        DROP TRIGGER IF EXISTS trg_alembic_updated_at
        ON public.alembic_version;
    """)

    op.execute("""
        DROP FUNCTION IF EXISTS public.update_alembic_timestamp();
    """)

    op.drop_column("alembic_version", "updated_at")
    op.drop_column("alembic_version", "created_at")