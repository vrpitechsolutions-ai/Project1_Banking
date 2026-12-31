"""Bridge the original authentication migration branch."""

from typing import Sequence, Union

revision: str = "b7a010000001"
down_revision: Union[str, Sequence[str], None] = "6493b03c31f2"
branch_labels = None
depends_on = None


def upgrade() -> None:
    pass


def downgrade() -> None:
    pass
