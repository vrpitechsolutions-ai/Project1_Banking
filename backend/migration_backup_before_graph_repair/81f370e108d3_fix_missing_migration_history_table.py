"""Compatibility revision; migration_history already exists."""

from typing import Sequence, Union

revision: str = "81f370e108d3"
down_revision: Union[str, Sequence[str], None] = "7582178c7b30"
branch_labels = None
depends_on = None


def upgrade() -> None:
    pass


def downgrade() -> None:
    pass
