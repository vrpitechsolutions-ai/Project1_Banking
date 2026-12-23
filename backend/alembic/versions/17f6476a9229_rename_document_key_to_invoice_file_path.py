"""rename_document_key_to_invoice_file_path

Revision ID: 17f6476a9229
Revises: d824ac19f602
Create Date: 2026-12-22 09:58:42.551225

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '17f6476a9229'
down_revision: Union[str, Sequence[str], None] = 'd824ac19f602'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    pass


def downgrade() -> None:
    """Downgrade schema."""
    pass
