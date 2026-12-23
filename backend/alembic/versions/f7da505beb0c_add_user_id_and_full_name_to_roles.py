
"""Add roles columns, Alembic timestamps and migration history.

Revision ID: f7da505beb0c
Revises: a92364df56b9
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# Revision identifiers
revision: str = 'f7da505beb0c'
down_revision: Union[str, Sequence[str], None] = 'a92364df56b9'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade database schema."""

    # 1. Add user_id column to roles
    op.add_column(
        'roles',
        sa.Column('user_id', sa.BigInteger(), nullable=True)
    )

    # 2. Add full_name column to roles
    op.add_column(
        'roles',
        sa.Column('full_name', sa.String(length=100), nullable=True)
    )

    # 3. Add foreign key from roles.user_id to users.user_id
    op.create_foreign_key(
        'fk_roles_user',
        'roles',
        'users',
        ['user_id'],
        ['user_id']
    )

    # 4. Add created_at to alembic_version
    op.add_column(
        'alembic_version',
        sa.Column(
            'created_at',
            sa.DateTime(timezone=True),
            server_default=sa.text('CURRENT_TIMESTAMP'),
            nullable=False
        )
    )

    # 5. Add updated_at to alembic_version
    op.add_column(
        'alembic_version',
        sa.Column(
            'updated_at',
            sa.DateTime(timezone=True),
            server_default=sa.text('CURRENT_TIMESTAMP'),
            nullable=False
        )
    )

    # 6. Create migration_history table
    op.create_table(
        'migration_history',

        sa.Column(
            'id',
            sa.BigInteger(),
            sa.Identity(always=True),
            primary_key=True
        ),

        sa.Column(
            'from_revision',
            sa.String(length=255),
            nullable=True
        ),

        sa.Column(
            'to_revision',
            sa.String(length=255),
            nullable=False
        ),

        sa.Column(
            'migration_status',
            sa.String(length=20),
            nullable=False
        ),

        sa.Column(
            'migrated_at',
            sa.DateTime(timezone=True),
            server_default=sa.text('CURRENT_TIMESTAMP')
        ),

        sa.Column(
            'created_at',
            sa.DateTime(timezone=True),
            server_default=sa.text('CURRENT_TIMESTAMP')
        ),

        sa.Column(
            'updated_at',
            sa.DateTime(timezone=True),
            server_default=sa.text('CURRENT_TIMESTAMP')
        )
    )

    # 7. Create PostgreSQL function for automatic updated_at
    op.execute("""
        CREATE FUNCTION set_updated_at()
        RETURNS TRIGGER AS $$
        BEGIN
            NEW.updated_at = CURRENT_TIMESTAMP;
            RETURN NEW;
        END;
        $$ LANGUAGE plpgsql;
    """)

    # 8. Create trigger for migration_history
    op.execute("""
        CREATE TRIGGER trg_migration_history_updated_at
        BEFORE UPDATE ON migration_history
        FOR EACH ROW
        EXECUTE FUNCTION set_updated_at();
    """)

    # 9. Create trigger for alembic_version
    op.execute("""
        CREATE TRIGGER trg_alembic_version_updated_at
        BEFORE UPDATE ON alembic_version
        FOR EACH ROW
        EXECUTE FUNCTION set_updated_at();
    """)

    # 10. Record this migration in migration_history
    op.execute("""
        INSERT INTO migration_history (
            from_revision,
            to_revision,
            migration_status
        )
        VALUES (
            'a92364df56b9',
            'f7da505beb0c',
            'SUCCESS'
        );
    """)


def downgrade() -> None:
    """Revert database schema changes."""

    # 1. Remove migration_history trigger
    op.execute("""
        DROP TRIGGER IF EXISTS trg_migration_history_updated_at
        ON migration_history;
    """)

    # 2. Remove alembic_version trigger
    op.execute("""
        DROP TRIGGER IF EXISTS trg_alembic_version_updated_at
        ON alembic_version;
    """)

    # 3. Remove PostgreSQL function
    op.execute("""
        DROP FUNCTION IF EXISTS set_updated_at();
    """)

    # 4. Remove migration_history table
    op.drop_table('migration_history')

    # 5. Remove timestamp columns from alembic_version
    op.drop_column('alembic_version', 'updated_at')
    op.drop_column('alembic_version', 'created_at')

    # 6. Remove foreign key from roles
    op.drop_constraint(
        'fk_roles_user',
        'roles',
        type_='foreignkey'
    )

    # 7. Remove added columns from roles
    op.drop_column('roles', 'full_name')
    op.drop_column('roles', 'user_id')
