"""Store the wallet refill trigger separately from the refill amount."""
from alembic import op
import sqlalchemy as sa

revision = "c418be370ad2"
down_revision = "a6e4d9c27f10"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column("wallet_accounts", sa.Column(
        "auto_top_up_threshold", sa.Numeric(15, 2), nullable=True
    ), schema="public")
    op.create_check_constraint(
        "chk_wallet_topup_threshold", "wallet_accounts",
        "auto_top_up_threshold IS NULL OR (auto_top_up_threshold > 0 "
        "AND auto_top_up_threshold <> 'NaN'::numeric)", schema="public"
    )


def downgrade():
    op.drop_constraint("chk_wallet_topup_threshold", "wallet_accounts",
                       type_="check", schema="public")
    op.drop_column("wallet_accounts", "auto_top_up_threshold", schema="public")
