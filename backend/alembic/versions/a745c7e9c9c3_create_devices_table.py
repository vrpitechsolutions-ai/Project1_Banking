"""Compatibility revision; devices already exists."""

from typing import Sequence, Union

revision: str = "a745c7e9c9c3"
down_revision: Union[str, Sequence[str], None] = "9ee5343e0a81"
branch_labels = None
depends_on = None


def upgrade() -> None:
    pass


def downgrade() -> None:
    pass
