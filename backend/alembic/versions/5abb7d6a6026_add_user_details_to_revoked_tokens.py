"""Compatibility revision; revoked token user columns already exist."""

from typing import Sequence, Union

revision: str = "5abb7d6a6026"
down_revision: Union[str, Sequence[str], None] = "1b540f884c41"
branch_labels = None
depends_on = None


def upgrade() -> None:
    pass


def downgrade() -> None:
    pass
