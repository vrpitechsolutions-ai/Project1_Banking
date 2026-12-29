from alembic import op
import sqlalchemy as sa

revision = "a6e4d9c27f10"
down_revision = "749a47b6af39"
branch_labels = None
depends_on = None

def upgrade():
    op.add_column("user_addresses", sa.Column("landmark", sa.String(150)))

def downgrade():
    op.drop_column("user_addresses", "landmark")
