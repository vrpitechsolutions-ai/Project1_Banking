"""Compatibility revision; migration_history already exists."""

from typing import Sequence, Union

revision: str = "f1ace5074887"
down_revision: Union[str, Sequence[str], None] = "b7c0e2f95513"
branch_labels = None
depends_on = None


def upgrade() -> None:
    pass


def downgrade() -> None:
    pass
