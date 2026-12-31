"""Merge authentication and invoice migration branches.

The token_version column, devices table, and revoked_tokens table
are created by migration 998f3abbda74.
"""

from typing import Sequence, Union

revision: str = "6be28a73b227"

down_revision: Union[str, Sequence[str], None] = (
    "5abb7d6a6026",
    "758408db35a9",
)

branch_labels = None
depends_on = None


def upgrade() -> None:
    pass


def downgrade() -> None:
    pass
