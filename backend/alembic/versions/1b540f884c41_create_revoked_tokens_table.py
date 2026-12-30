"""Compatibility revision; revoked_tokens already exists."""

from typing import Sequence, Union

revision: str = "1b540f884c41"
down_revision: Union[str, Sequence[str], None] = "a745c7e9c9c3"
branch_labels = None
depends_on = None


def upgrade() -> None:
    pass


def downgrade() -> None:
    pass
