"""add payment order relationships

Revision ID: 4861253927fc
Revises: 46cc7be291a6
"""

from typing import Sequence, Union

from alembic import op

revision: str = '4861253927fc'
down_revision: Union[str, Sequence[str], None] = '46cc7be291a6'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    pass


def downgrade() -> None:
    """Downgrade schema."""
    pass