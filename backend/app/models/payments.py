
import sqlalchemy as sa
from app.db.session import Base
from app.models.bank_account import BankAccount
from app.models.dashboard import WalletSnapshot
 
# Composite reference targets for ownership checks.
sa.Index(
    "ux_payment_bank_owner", BankAccount.account_id, BankAccount.user_id, unique=True
)
sa.Index(
    "ux_payment_wallet_owner",
    WalletSnapshot.wallet_id,
    WalletSnapshot.user_id,
    unique=True,
)
 
 
def key():
    return sa.Column(sa.BigInteger, sa.Identity(always=True), primary_key=True)
 
 
def text(n):
    return sa.Column(sa.String(n), nullable=False)
 
 
def ref(target):
    return sa.Column(sa.BigInteger, sa.ForeignKey(target), nullable=False)
 
 
def timestamp():
    return sa.Column(sa.DateTime(timezone=True))
 
 
def money():
    return sa.Column(sa.Numeric(18, 2))
 
 
def flag():
    return sa.Column(sa.Boolean, nullable=False, server_default=sa.text("false"))
 
 
class Record:
    created_at = sa.Column(
        sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()
    )
    updated_at = sa.Column(
        sa.DateTime(timezone=True),
        nullable=False,
        server_default=sa.func.now(),
        onupdate=sa.func.now(),
    )
 
 
class BankPaymentProfile(Record, Base):
    __tablename__ = "bank_payment_profiles"
    account_id = sa.Column(
        sa.BigInteger, sa.ForeignKey("bank_accounts.account_id"), primary_key=True
    )
    masked_upi_id = sa.Column(sa.String(120))
    upi_enabled = flag()
    balance_inr = money()
    balance_as_of = timestamp()
    daily_limit_inr = money()
    __table_args__ = (
        sa.CheckConstraint(
            "(balance_inr IS NULL) = (balance_as_of IS NULL) AND daily_limit_inr >= 0",
            name="ck_payment_balance_time",
        ),
    )
 
 
class WalletSetting(Record, Base):
    __tablename__ = "wallet_settings"
    wallet_id = sa.Column(
        sa.BigInteger, sa.ForeignKey("wallet_snapshots.wallet_id"), primary_key=True
    )
    monthly_limit_inr = money()
    auto_top_up = flag()
    threshold_inr = money()
    top_up_inr = money()
    __table_args__ = (
        sa.CheckConstraint(
            """monthly_limit_inr >= 0 AND threshold_inr >= 0 AND top_up_inr > 0
    AND (NOT auto_top_up OR (threshold_inr IS NOT NULL AND top_up_inr IS NOT NULL))""",
            name="ck_wallet_limits",
        ),
    )
 
 
class Beneficiary(Record, Base):
    __tablename__ = "beneficiaries"
    beneficiary_id = key()
    user_id = ref("users.user_id")
    display_name = text(120)
    destination_type = text(12)
    masked_destination = text(150)
    destination_token = text(255)
    ifsc = sa.Column(sa.String(11))
    verified_at = timestamp()
    archived_at = timestamp()
    __table_args__ = (
        sa.UniqueConstraint("beneficiary_id", "user_id", name="uq_payee_owner"),
        sa.UniqueConstraint("user_id", "destination_token", name="uq_payee_token"),
        sa.CheckConstraint(
            """(destination_type='BANK' AND ifsc IS NOT NULL AND ifsc ~ '^[A-Z]{4}0[A-Z0-9]{6}$')
      OR (destination_type IN ('UPI','PHONE') AND ifsc IS NULL)""",
            name="ck_payee_type",
        ),
    )
 
 
class BillCategory(Record, Base):
    __tablename__ = "bill_categories"
    category_id = key()
    code = sa.Column(sa.String(32), unique=True, nullable=False)
    title = text(100)
    icon_key = text(50)
    sort_order = sa.Column(sa.Integer, nullable=False, server_default="0")
 
 
class Biller(Record, Base):
    __tablename__ = "billers"
    biller_id = key()
    category_id = ref("bill_categories.category_id")
    provider_code = sa.Column(sa.String(100), unique=True, nullable=False)
    biller_name = text(160)
    is_active = flag()
 
 
class PaymentTransaction(Record, Base):
    __tablename__ = "payment_transactions"
    transaction_id = key()
    user_id = ref("users.user_id")
    account_id = sa.Column(sa.BigInteger)
    wallet_id = sa.Column(sa.BigInteger)
    beneficiary_id = sa.Column(sa.BigInteger)
    biller_id = sa.Column(sa.BigInteger, sa.ForeignKey("billers.biller_id"))
    masked_consumer_ref = sa.Column(sa.String(100))
    request_key = text(100)
    provider_reference = sa.Column(sa.String(150))
    provider = text(60)
    kind = text(24)
    direction = text(6)
    method = text(16)
    display_label = text(180)
    amount_inr = sa.Column(sa.Numeric(18, 2), nullable=False)
    fee_inr = sa.Column(sa.Numeric(18, 2), nullable=False, server_default="0")
    purpose = sa.Column(sa.String(250))
    status = sa.Column(sa.String(16), nullable=False, server_default="PENDING")
    completed_at = timestamp()
    __table_args__ = (
        sa.ForeignKeyConstraint(
            ["account_id", "user_id"],
            ["bank_accounts.account_id", "bank_accounts.user_id"],
            name="fk_payment_bank_owner",
        ),
        sa.ForeignKeyConstraint(
            ["wallet_id", "user_id"],
            ["wallet_snapshots.wallet_id", "wallet_snapshots.user_id"],
            name="fk_payment_wallet_owner",
        ),
        sa.ForeignKeyConstraint(
            ["beneficiary_id", "user_id"],
            ["beneficiaries.beneficiary_id", "beneficiaries.user_id"],
            name="fk_payment_payee_owner",
        ),
        sa.UniqueConstraint("user_id", "request_key", name="uq_payment_request"),
        sa.UniqueConstraint(
            "provider", "provider_reference", name="uq_payment_provider_ref"
        ),
        sa.CheckConstraint(
            "num_nonnulls(account_id,wallet_id)=1", name="ck_payment_instrument"
        ),
        sa.CheckConstraint(
            "amount_inr > 0 AND fee_inr >= 0 AND btrim(request_key) <> ''",
            name="ck_payment_amount",
        ),
        sa.CheckConstraint(
            "method IN ('UPI','IMPS','NEFT','WALLET','OTHER')", name="ck_payment_method"
        ),
        sa.CheckConstraint(
            """(direction='DEBIT' AND kind IN ('TRANSFER','BILL','RECHARGE','WALLET_WITHDRAWAL','PURCHASE','AUTOPAY')) OR
        (direction='CREDIT' AND kind IN ('RECEIVED','WALLET_TOPUP','REFUND','CASHBACK') AND fee_inr=0)""",
            name="ck_payment_direction",
        ),
        sa.CheckConstraint(
            """(kind='TRANSFER')=(beneficiary_id IS NOT NULL) AND
        (kind IN ('BILL','RECHARGE'))=(biller_id IS NOT NULL) AND
        (kind NOT IN ('WALLET_TOPUP','WALLET_WITHDRAWAL') OR wallet_id IS NOT NULL)""",
            name="ck_payment_kind",
        ),
        sa.CheckConstraint(
            """(status IN ('PENDING','PROCESSING') AND completed_at IS NULL) OR
        (status='FAILED' AND completed_at IS NOT NULL) OR
        (status='SUCCESS' AND completed_at IS NOT NULL AND provider_reference IS NOT NULL AND btrim(provider_reference)<>'')""",
            name="ck_payment_result",
        ),
        sa.Index("ix_payment_history", "user_id", "created_at"),
        sa.Index("ix_payment_summary", "user_id", "completed_at"),
    )
 
 
class PaymentAuthorization(Record, Base):
    __tablename__ = "payment_authorizations"
    authorization_id = key()
    transaction_id = ref("payment_transactions.transaction_id")
    attempt_reference = sa.Column(sa.String(150), nullable=False, unique=True)
    status = sa.Column(sa.String(12), nullable=False, server_default="PENDING")
    responded_at = timestamp()
    __table_args__ = (
        sa.CheckConstraint(
            """(status='PENDING' AND responded_at IS NULL) OR (status IN ('APPROVED','DECLINED','EXPIRED','CANCELLED') AND responded_at IS NOT NULL)""",
            name="ck_payment_auth",
        ),
        sa.Index(
            "ux_payment_active_auth",
            "transaction_id",
            unique=True,
            postgresql_where=sa.text("status IN ('PENDING','APPROVED')"),
        ),
    )
 
 
class PaymentReceipt(Record, Base):
    __tablename__ = "payment_receipts"
    receipt_id = key()
    transaction_id = ref("payment_transactions.transaction_id")
    receipt_no = sa.Column(sa.String(80), unique=True, nullable=False)
    storage_key = sa.Column(sa.String(500), unique=True, nullable=False)
    __table_args__ = (sa.UniqueConstraint("transaction_id", name="uq_payment_receipt"),)
 
 