"""Compatibility revision; roles.full_name is created by an earlier migration."""

from typing import Sequence, Union

revision: str = "62d69f07ba13"
down_revision: Union[str, Sequence[str], None] = "479dc7762a73"
branch_labels = None
depends_on = None


def upgrade() -> None:
    pass


def downgrade() -> None:
    pass
