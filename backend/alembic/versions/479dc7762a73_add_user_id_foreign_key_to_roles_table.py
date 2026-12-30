"""Compatibility revision; roles.user_id is created by an earlier migration."""

from typing import Sequence, Union

revision: str = "479dc7762a73"
down_revision: Union[str, Sequence[str], None] = "b7a010000001"
branch_labels = None
depends_on = None


def upgrade() -> None:
    pass


def downgrade() -> None:
    pass
