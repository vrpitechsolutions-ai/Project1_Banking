"""Add user_id foreign key to roles table.

Revision ID: 479dc7762a73
Revises: b7a010000001
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "479dc7762a73"

down_revision: Union[str, Sequence[str], None] = "b7a010000001"

branch_labels: Union[str, Sequence[str], None] = None

depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:

    op.add_column(
        "roles",
        sa.Column(
            "user_id",
            sa.BigInteger(),
            nullable=True
        )
    )

    op.create_foreign_key(
        "fk_roles_user",
        "roles",
        "users",
        ["user_id"],
        ["user_id"]
    )


def downgrade() -> None:

    op.drop_constraint(
        "fk_roles_user",
        "roles",
        type_="foreignkey"
    )

    op.drop_column(
        "roles",
        "user_id"
    )