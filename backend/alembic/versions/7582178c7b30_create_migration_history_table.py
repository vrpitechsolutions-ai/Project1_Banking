"""Create migration history table

Revision ID: 7582178c7b30
Revises: f1ace5074887
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "7582178c7b30"

down_revision: Union[str, Sequence[str], None] = "f1ace5074887"

branch_labels: Union[str, Sequence[str], None] = None

depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    pass


def downgrade() -> None:
    pass