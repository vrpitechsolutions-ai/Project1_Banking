"""merge_invoice_migrations

Revision ID: 758408db35a9
Revises: 17f6476a9229, 4ec72f1a6bd9
Create Date: 2026-12-22 10:12:00.706803

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '758408db35a9'
down_revision: Union[str, Sequence[str], None] = ('17f6476a9229', '4ec72f1a6bd9')
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    pass


def downgrade() -> None:
    """Downgrade schema."""
    pass
