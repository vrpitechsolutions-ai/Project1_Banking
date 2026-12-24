"""test automatic migration history

Revision ID: 58db1e7e1a03
Revises: f7da505beb0c
"""

from typing import Sequence, Union

revision: str = '58db1e7e1a03'
down_revision: Union[str, Sequence[str], None] = 'f7da505beb0c'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    pass


def downgrade() -> None:
    pass
