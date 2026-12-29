
"""Add migration history and Alembic timestamps."""

from alembic import op
import sqlalchemy as sa

revision = '749a47b6af39'
down_revision = "eeb69e26e782"
branch_labels = None
depends_on = None

def upgrade():

    op.add_column(
        "alembic_version",
        sa.Column(
            "created_at", sa.DateTime(timezone=True),
            nullable=False, server_default=sa.func.now()
        )
    )

    op.add_column(
        "alembic_version",
        sa.Column(
            "updated_at", sa.DateTime(timezone=True),
            nullable=False, server_default=sa.func.now()
        )
    )

    op.create_table(
        "migration_history",
        sa.Column("id", sa.BigInteger(), sa.Identity(always=True), primary_key=True),
        sa.Column("from_version", sa.Text()),
        sa.Column("to_version", sa.Text()),
        sa.Column("migration_type", sa.String(20), nullable=False),
        sa.Column("migrated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        schema="public"
    )

    op.execute("""
        CREATE FUNCTION public.update_alembic_timestamp()
        RETURNS trigger
        LANGUAGE plpgsql
        AS $$
        BEGIN
            NEW.updated_at = CURRENT_TIMESTAMP;
            RETURN NEW;
        END;
        $$
    """)

    op.execute("""
        CREATE TRIGGER trg_alembic_updated_at
        BEFORE UPDATE ON public.alembic_version
        FOR EACH ROW
        EXECUTE FUNCTION public.update_alembic_timestamp()
    """)

def downgrade():
    op.execute("DROP TRIGGER trg_alembic_updated_at ON public.alembic_version")
    op.execute("DROP FUNCTION public.update_alembic_timestamp()")
    op.drop_table("migration_history", schema="public")
    op.drop_column("alembic_version", "updated_at")
    op.drop_column("alembic_version", "created_at")
