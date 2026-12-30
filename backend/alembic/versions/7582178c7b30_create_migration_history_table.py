"""Compatibility revision for migration history."""

from typing import Sequence, Union

revision: str = "7582178c7b30"
down_revision: Union[str, Sequence[str], None] = "f1ace5074887"
branch_labels = None
depends_on = None


def upgrade() -> None:
    pass


def downgrade() -> None:
    pass
