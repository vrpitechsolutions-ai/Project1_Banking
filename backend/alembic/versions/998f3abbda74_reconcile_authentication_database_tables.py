
"""reconcile authentication database tables

Revision ID: 998f3abbda74
Revises: 15d4be12bba3
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# Revision identifiers
revision: str = '998f3abbda74'
down_revision: Union[str, Sequence[str], None] = '15d4be12bba3'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Create missing authentication database structures."""

    # 1. Add token_version to users
    op.add_column(
        'users',
        sa.Column(
            'token_version',
            sa.Integer(),
            server_default=sa.text('0'),
            nullable=False
        )
    )

    # 2. Create devices table
    op.create_table(
        'devices',
        sa.Column(
            'device_id',
            sa.BigInteger(),
            sa.Identity(always=True),
            nullable=False
        ),
        sa.Column('user_id', sa.BigInteger(), nullable=False),
        sa.Column('device_name', sa.String(100), nullable=True),
        sa.Column('device_type', sa.String(30), nullable=False),
        sa.Column('operating_system', sa.String(50), nullable=True),
        sa.Column('browser', sa.String(50), nullable=True),
        sa.Column('device_token', sa.String(255), nullable=True),
        sa.Column(
            'last_login',
            sa.TIMESTAMP(),
            server_default=sa.text('CURRENT_TIMESTAMP'),
            nullable=True
        ),
        sa.Column(
            'created_at',
            sa.TIMESTAMP(),
            server_default=sa.text('CURRENT_TIMESTAMP'),
            nullable=True
        ),
        sa.Column(
            'updated_at',
            sa.TIMESTAMP(),
            server_default=sa.text('CURRENT_TIMESTAMP'),
            nullable=True
        ),
        sa.PrimaryKeyConstraint('device_id'),
        sa.ForeignKeyConstraint(
            ['user_id'],
            ['users.user_id'],
            name='fk_devices_user'
        ),
        sa.UniqueConstraint('device_token')
    )

    # 3. Create revoked_tokens table
    op.create_table(
        'revoked_tokens',
        sa.Column(
            'revoked_token_id',
            sa.BigInteger(),
            sa.Identity(always=True),
            nullable=False
        ),
        sa.Column('user_id', sa.BigInteger(), nullable=True),
        sa.Column('user_name', sa.String(100), nullable=True),
        sa.Column('token_jti', sa.String(255), nullable=False),
        sa.Column('expires_at', sa.TIMESTAMP(), nullable=False),
        sa.Column(
            'created_at',
            sa.TIMESTAMP(),
            server_default=sa.text('CURRENT_TIMESTAMP'),
            nullable=True
        ),
        sa.PrimaryKeyConstraint('revoked_token_id'),
        sa.ForeignKeyConstraint(
            ['user_id'],
            ['users.user_id'],
            name='fk_revoked_tokens_user'
        ),
        sa.UniqueConstraint(
            'token_jti',
            name='uq_revoked_tokens_token_jti'
        )
    )


def downgrade() -> None:
    """Remove the authentication database structures."""

    op.drop_table('revoked_tokens')
    op.drop_table('devices')
    op.drop_column('users', 'token_version')
