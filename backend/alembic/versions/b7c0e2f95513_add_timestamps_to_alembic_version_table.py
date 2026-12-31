"""Compatibility revision; Alembic timestamps already exist."""

from typing import Sequence, Union

revision: str = "b7c0e2f95513"
down_revision: Union[str, Sequence[str], None] = "62d69f07ba13"
branch_labels = None
depends_on = None


def upgrade() -> None:
    pass


def downgrade() -> None:
    pass
