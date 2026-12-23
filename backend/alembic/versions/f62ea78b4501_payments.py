"""Payments and transfers display and tracking."""
 
from alembic import op
import sqlalchemy as sa
 
revision = "f62ea78b4501"
down_revision = "e59b41d780ac"
branch_labels = None
depends_on = None
 
 
def upgrade():
    op.create_index(
        "ux_payment_bank_owner", "bank_accounts", ["account_id", "user_id"], unique=True
    )
    op.create_index(
        "ux_payment_wallet_owner",
        "wallet_snapshots",
        ["wallet_id", "user_id"],
        unique=True,
    )
    op.create_table(
        "bill_categories",
        sa.Column(
            "category_id", sa.BigInteger(), sa.Identity(always=True), nullable=False
        ),
        sa.Column("code", sa.String(length=32), nullable=False),
        sa.Column("title", sa.String(length=100), nullable=False),
        sa.Column("icon_key", sa.String(length=50), nullable=False),
        sa.Column("sort_order", sa.Integer(), server_default="0", nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.PrimaryKeyConstraint("category_id"),
        sa.UniqueConstraint("code"),
    )
    op.create_table(
        "beneficiaries",
        sa.Column(
            "beneficiary_id", sa.BigInteger(), sa.Identity(always=True), nullable=False
        ),
        sa.Column("user_id", sa.BigInteger(), nullable=False),
        sa.Column("display_name", sa.String(length=120), nullable=False),
        sa.Column("destination_type", sa.String(length=12), nullable=False),
        sa.Column("masked_destination", sa.String(length=150), nullable=False),
        sa.Column("destination_token", sa.String(length=255), nullable=False),
        sa.Column("ifsc", sa.String(length=11), nullable=True),
        sa.Column("verified_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("archived_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.CheckConstraint(
            "(destination_type='BANK' AND ifsc IS NOT NULL AND ifsc ~ '^[A-Z]{4}0[A-Z0-9]{6}$')\n      OR (destination_type IN ('UPI','PHONE') AND ifsc IS NULL)",
            name="ck_payee_type",
        ),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["users.user_id"],
        ),
        sa.PrimaryKeyConstraint("beneficiary_id"),
        sa.UniqueConstraint("beneficiary_id", "user_id", name="uq_payee_owner"),
        sa.UniqueConstraint("user_id", "destination_token", name="uq_payee_token"),
    )
    op.create_table(
        "billers",
        sa.Column(
            "biller_id", sa.BigInteger(), sa.Identity(always=True), nullable=False
        ),
        sa.Column("category_id", sa.BigInteger(), nullable=False),
        sa.Column("provider_code", sa.String(length=100), nullable=False),
        sa.Column("biller_name", sa.String(length=160), nullable=False),
        sa.Column(
            "is_active", sa.Boolean(), server_default=sa.text("false"), nullable=False
        ),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.ForeignKeyConstraint(
            ["category_id"],
            ["bill_categories.category_id"],
        ),
        sa.PrimaryKeyConstraint("biller_id"),
        sa.UniqueConstraint("provider_code"),
    )
    op.create_table(
        "wallet_settings",
        sa.Column("wallet_id", sa.BigInteger(), nullable=False),
        sa.Column(
            "monthly_limit_inr", sa.Numeric(precision=18, scale=2), nullable=True
        ),
        sa.Column(
            "auto_top_up", sa.Boolean(), server_default=sa.text("false"), nullable=False
        ),
        sa.Column("threshold_inr", sa.Numeric(precision=18, scale=2), nullable=True),
        sa.Column("top_up_inr", sa.Numeric(precision=18, scale=2), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.CheckConstraint(
            "monthly_limit_inr >= 0 AND threshold_inr >= 0 AND top_up_inr > 0\n    AND (NOT auto_top_up OR (threshold_inr IS NOT NULL AND top_up_inr IS NOT NULL))",
            name="ck_wallet_limits",
        ),
        sa.ForeignKeyConstraint(
            ["wallet_id"],
            ["wallet_snapshots.wallet_id"],
        ),
        sa.PrimaryKeyConstraint("wallet_id"),
    )
    op.create_table(
        "bank_payment_profiles",
        sa.Column("account_id", sa.BigInteger(), nullable=False),
        sa.Column("masked_upi_id", sa.String(length=120), nullable=True),
        sa.Column(
            "upi_enabled", sa.Boolean(), server_default=sa.text("false"), nullable=False
        ),
        sa.Column("balance_inr", sa.Numeric(precision=18, scale=2), nullable=True),
        sa.Column("balance_as_of", sa.DateTime(timezone=True), nullable=True),
        sa.Column("daily_limit_inr", sa.Numeric(precision=18, scale=2), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.CheckConstraint(
            "(balance_inr IS NULL) = (balance_as_of IS NULL) AND daily_limit_inr >= 0",
            name="ck_payment_balance_time",
        ),
        sa.ForeignKeyConstraint(
            ["account_id"],
            ["bank_accounts.account_id"],
        ),
        sa.PrimaryKeyConstraint("account_id"),
    )
    op.create_table(
        "payment_transactions",
        sa.Column(
            "transaction_id", sa.BigInteger(), sa.Identity(always=True), nullable=False
        ),
        sa.Column("user_id", sa.BigInteger(), nullable=False),
        sa.Column("account_id", sa.BigInteger(), nullable=True),
        sa.Column("wallet_id", sa.BigInteger(), nullable=True),
        sa.Column("beneficiary_id", sa.BigInteger(), nullable=True),
        sa.Column("biller_id", sa.BigInteger(), nullable=True),
        sa.Column("masked_consumer_ref", sa.String(length=100), nullable=True),
        sa.Column("request_key", sa.String(length=100), nullable=False),
        sa.Column("provider_reference", sa.String(length=150), nullable=True),
        sa.Column("provider", sa.String(length=60), nullable=False),
        sa.Column("kind", sa.String(length=24), nullable=False),
        sa.Column("direction", sa.String(length=6), nullable=False),
        sa.Column("method", sa.String(length=16), nullable=False),
        sa.Column("display_label", sa.String(length=180), nullable=False),
        sa.Column("amount_inr", sa.Numeric(precision=18, scale=2), nullable=False),
        sa.Column(
            "fee_inr",
            sa.Numeric(precision=18, scale=2),
            server_default="0",
            nullable=False,
        ),
        sa.Column("purpose", sa.String(length=250), nullable=True),
        sa.Column(
            "status", sa.String(length=16), server_default="PENDING", nullable=False
        ),
        sa.Column("completed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.CheckConstraint(
            "(direction='DEBIT' AND kind IN ('TRANSFER','BILL','RECHARGE','WALLET_WITHDRAWAL','PURCHASE','AUTOPAY')) OR\n        (direction='CREDIT' AND kind IN ('RECEIVED','WALLET_TOPUP','REFUND','CASHBACK') AND fee_inr=0)",
            name="ck_payment_direction",
        ),
        sa.CheckConstraint(
            "(kind='TRANSFER')=(beneficiary_id IS NOT NULL) AND\n        (kind IN ('BILL','RECHARGE'))=(biller_id IS NOT NULL) AND\n        (kind NOT IN ('WALLET_TOPUP','WALLET_WITHDRAWAL') OR wallet_id IS NOT NULL)",
            name="ck_payment_kind",
        ),
        sa.CheckConstraint(
            "(status IN ('PENDING','PROCESSING') AND completed_at IS NULL) OR\n        (status='FAILED' AND completed_at IS NOT NULL) OR\n        (status='SUCCESS' AND completed_at IS NOT NULL AND provider_reference IS NOT NULL AND btrim(provider_reference)<>'')",
            name="ck_payment_result",
        ),
        sa.CheckConstraint(
            "amount_inr > 0 AND fee_inr >= 0 AND btrim(request_key) <> ''",
            name="ck_payment_amount",
        ),
        sa.CheckConstraint(
            "method IN ('UPI','IMPS','NEFT','WALLET','OTHER')", name="ck_payment_method"
        ),
        sa.CheckConstraint(
            "num_nonnulls(account_id,wallet_id)=1", name="ck_payment_instrument"
        ),
        sa.ForeignKeyConstraint(
            ["account_id", "user_id"],
            ["bank_accounts.account_id", "bank_accounts.user_id"],
            name="fk_payment_bank_owner",
        ),
        sa.ForeignKeyConstraint(
            ["beneficiary_id", "user_id"],
            ["beneficiaries.beneficiary_id", "beneficiaries.user_id"],
            name="fk_payment_payee_owner",
        ),
        sa.ForeignKeyConstraint(
            ["biller_id"],
            ["billers.biller_id"],
        ),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["users.user_id"],
        ),
        sa.ForeignKeyConstraint(
            ["wallet_id", "user_id"],
            ["wallet_snapshots.wallet_id", "wallet_snapshots.user_id"],
            name="fk_payment_wallet_owner",
        ),
        sa.PrimaryKeyConstraint("transaction_id"),
        sa.UniqueConstraint(
            "provider", "provider_reference", name="uq_payment_provider_ref"
        ),
        sa.UniqueConstraint("user_id", "request_key", name="uq_payment_request"),
    )
    op.create_index(
        "ix_payment_history",
        "payment_transactions",
        ["user_id", "created_at"],
        unique=False,
    )
    op.create_index(
        "ix_payment_summary",
        "payment_transactions",
        ["user_id", "completed_at"],
        unique=False,
    )
    op.create_table(
        "payment_authorizations",
        sa.Column(
            "authorization_id",
            sa.BigInteger(),
            sa.Identity(always=True),
            nullable=False,
        ),
        sa.Column("transaction_id", sa.BigInteger(), nullable=False),
        sa.Column("attempt_reference", sa.String(length=150), nullable=False),
        sa.Column(
            "status", sa.String(length=12), server_default="PENDING", nullable=False
        ),
        sa.Column("responded_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.CheckConstraint(
            "(status='PENDING' AND responded_at IS NULL) OR (status IN ('APPROVED','DECLINED','EXPIRED','CANCELLED') AND responded_at IS NOT NULL)",
            name="ck_payment_auth",
        ),
        sa.ForeignKeyConstraint(
            ["transaction_id"],
            ["payment_transactions.transaction_id"],
        ),
        sa.PrimaryKeyConstraint("authorization_id"),
        sa.UniqueConstraint("attempt_reference"),
    )
    op.create_index(
        "ux_payment_active_auth",
        "payment_authorizations",
        ["transaction_id"],
        unique=True,
        postgresql_where=sa.text("status IN ('PENDING','APPROVED')"),
    )
    op.create_table(
        "payment_receipts",
        sa.Column(
            "receipt_id", sa.BigInteger(), sa.Identity(always=True), nullable=False
        ),
        sa.Column("transaction_id", sa.BigInteger(), nullable=False),
        sa.Column("receipt_no", sa.String(length=80), nullable=False),
        sa.Column("storage_key", sa.String(length=500), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.ForeignKeyConstraint(
            ["transaction_id"],
            ["payment_transactions.transaction_id"],
        ),
        sa.PrimaryKeyConstraint("receipt_id"),
        sa.UniqueConstraint("receipt_no"),
        sa.UniqueConstraint("storage_key"),
        sa.UniqueConstraint("transaction_id", name="uq_payment_receipt"),
    )
    op.execute("""INSERT INTO bill_categories(code,title,icon_key,sort_order) VALUES
    ('ELECTRICITY','Electricity','power',1),('MOBILE','Mobile recharge and postpaid','phone',2),
    ('BROADBAND','Broadband','wifi',3),('WATER','Water bill','water',4),('DTH','DTH and cable','tv',5),
    ('LPG','LPG cylinder','gas',6),('FASTAG','FASTag','car',7)""")
    op.execute(
        """CREATE FUNCTION require_success_for_receipt() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN
      IF NOT EXISTS (SELECT 1 FROM payment_transactions WHERE transaction_id=NEW.transaction_id AND status='SUCCESS') THEN
        RAISE EXCEPTION 'Receipt requires a successful transaction';
      END IF;
      RETURN NEW;
    END; $$"""
    )
    op.execute(
        "CREATE TRIGGER payment_receipt_guard BEFORE INSERT OR UPDATE ON payment_receipts FOR EACH ROW EXECUTE FUNCTION require_success_for_receipt()"
    )
    op.execute(
        """CREATE FUNCTION protect_payment_result() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN
      IF OLD.status IN ('SUCCESS','FAILED') OR
        (to_jsonb(NEW) - ARRAY['status','completed_at','provider_reference','updated_at']) IS DISTINCT FROM
        (to_jsonb(OLD) - ARRAY['status','completed_at','provider_reference','updated_at']) THEN
        RAISE EXCEPTION 'Cannot rewrite a final transaction or change the request';
      END IF;
      NEW.updated_at=clock_timestamp();
      RETURN NEW;
    END; $$"""
    )
    op.execute(
        "CREATE TRIGGER payment_result_guard BEFORE UPDATE ON payment_transactions FOR EACH ROW EXECUTE FUNCTION protect_payment_result()"
    )
 
 
def downgrade():
    op.execute("DROP TRIGGER payment_receipt_guard ON payment_receipts")
    op.execute("DROP FUNCTION require_success_for_receipt()")
    op.execute("DROP TRIGGER payment_result_guard ON payment_transactions")
    op.execute("DROP FUNCTION protect_payment_result()")
    op.drop_table("payment_receipts")
    op.drop_index(
        "ux_payment_active_auth",
        table_name="payment_authorizations",
        postgresql_where=sa.text("status IN ('PENDING','APPROVED')"),
    )
    op.drop_table("payment_authorizations")
    op.drop_index("ix_payment_summary", table_name="payment_transactions")
    op.drop_index("ix_payment_history", table_name="payment_transactions")
    op.drop_table("payment_transactions")
    op.drop_table("bank_payment_profiles")
    op.drop_table("wallet_settings")
    op.drop_table("billers")
    op.drop_table("beneficiaries")
    op.drop_table("bill_categories")
    op.drop_index("ux_payment_wallet_owner", table_name="wallet_snapshots")
    op.drop_index("ux_payment_bank_owner", table_name="bank_accounts")
 