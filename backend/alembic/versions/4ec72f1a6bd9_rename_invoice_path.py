
from alembic import op

revision = "4ec72f1a6bd9"
down_revision = "d824ac19f602"
branch_labels = None
depends_on = None

def upgrade():
    op.alter_column("digital_service_invoices", "document_key",
                    new_column_name="invoice_file_path", schema="public")


def downgrade():
    op.alter_column("digital_service_invoices", "invoice_file_path",
                    new_column_name="document_key", schema="public")
