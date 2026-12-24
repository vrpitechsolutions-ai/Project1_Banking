import sqlalchemy as sa
from app.db.session import Base


def pk():
    return sa.Column(sa.BigInteger, sa.Identity(always=True), primary_key=True)


def fk(target):
    return sa.Column(sa.BigInteger, sa.ForeignKey(target), nullable=False)


def string(n):
    return sa.Column(sa.String(n), nullable=False)


def created():
    return sa.Column(
        sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()
    )


class Bank(Base):
    __tablename__ = "banks"
    bank_id = pk()
    bank_name = string(150)
    bank_code = sa.Column(sa.String(4), unique=True, nullable=False)
    is_active = sa.Column(sa.Boolean, nullable=False, server_default=sa.true())
    updated_at = sa.Column(
        sa.DateTime(timezone=True),
        nullable=False,
        server_default=sa.func.now(),
        server_onupdate=sa.FetchedValue(),
    )
    created_at = created()
    __table_args__ = (
        sa.CheckConstraint("bank_code ~ '^[A-Z]{4}$'", name="ck_bank_code"),
    )


class BankBranch(Base):
    __tablename__ = "bank_branches"
    branch_id = pk()
    bank_id = sa.Column(
        sa.BigInteger, sa.ForeignKey("banks.bank_id"), nullable=False, index=True
    )
    ifsc_code = sa.Column(sa.String(11), nullable=False, unique=True)
    branch_name = string(150)
    city = string(100)
    state = string(100)
    instant_payment_supported = sa.Column(
        sa.Boolean, nullable=False, server_default=sa.text("false")
    )
    is_active = sa.Column(sa.Boolean, nullable=False, server_default=sa.true())
    updated_at = sa.Column(
        sa.DateTime(timezone=True),
        nullable=False,
        server_default=sa.func.now(),
        server_onupdate=sa.FetchedValue(),
    )
    created_at = created()
    __table_args__ = (
        sa.CheckConstraint(
            "ifsc_code ~ '^[A-Z]{4}0[A-Z0-9]{6}$'",
            name="ck_branch_ifsc",
        ),
    )


class BankAccount(Base):
    __tablename__ = "bank_accounts"
    bank_account_id = pk()
    user_id = fk("users.user_id")
    branch_id = fk("bank_branches.branch_id")
    account_holder_name = string(120)
    account_type = string(12)
    account_last_four_digits = string(4)
    payment_provider_name = string(60)
    bank_account_token = sa.Column(sa.String(255))
    account_fingerprint = sa.Column(sa.String(128))
    is_primary_account = sa.Column(
        sa.Boolean, nullable=False, server_default=sa.text("false")
    )
    verified_at = sa.Column(
        sa.DateTime(timezone=True), server_onupdate=sa.FetchedValue()
    )
    removed_at = sa.Column(sa.DateTime(timezone=True))
    created_at = created()
    updated_at = sa.Column(
        sa.DateTime(timezone=True),
        nullable=False,
        server_default=sa.func.now(),
        server_onupdate=sa.FetchedValue(),
    )
    __table_args__ = (
        sa.CheckConstraint(
            "account_type IN ('SAVINGS','CURRENT')", name="ck_bank_account_type"
        ),
        sa.CheckConstraint(
            "account_last_four_digits ~ '^[0-9]{4}$'", name="ck_bank_digits"
        ),
        sa.CheckConstraint(
            "NOT is_primary_account OR (verified_at IS NOT NULL AND removed_at IS NULL)",
            name="ck_primary_verified",
        ),
        sa.CheckConstraint(
            """(removed_at IS NULL AND bank_account_token IS NOT NULL AND btrim(bank_account_token) <> '' AND account_fingerprint IS NOT NULL AND btrim(account_fingerprint) <> '') OR
      (removed_at IS NOT NULL AND bank_account_token IS NULL AND account_fingerprint IS NULL)""",
            name="ck_bank_token",
        ),
        sa.Index(
            "ux_bank_primary",
            "user_id",
            unique=True,
            postgresql_where=sa.text("is_primary_account"),
        ),
        sa.Index(
            "ux_bank_link",
            "user_id",
            "account_fingerprint",
            unique=True,
            postgresql_where=sa.text("removed_at IS NULL"),
        ),
    )


class BankVerification(Base):
    __tablename__ = "bank_account_verifications"
    verification_id = pk()
    bank_account_id = fk("bank_accounts.bank_account_id")
    verification_request_number = sa.Column(sa.String(100), nullable=False, unique=True)
    provider_transaction_number = sa.Column(sa.String(150), unique=True)
    verification_amount = sa.Column(
        sa.Numeric(10, 2), nullable=False, server_default="1.00"
    )
    verification_status = sa.Column(
        sa.String(12), nullable=False, server_default="PENDING"
    )
    is_account_holder_name_matched = sa.Column(sa.Boolean)
    verification_failure_reason = sa.Column(sa.String(80))
    verification_requested_at = created()
    verification_completed_at = sa.Column(sa.DateTime(timezone=True))
    __table_args__ = (
        sa.CheckConstraint("verification_amount=1.00", name="ck_penny_amount"),
        sa.CheckConstraint(
            """(verification_status='PENDING' AND verification_completed_at IS NULL) OR
        (verification_status='FAILED' AND verification_completed_at IS NOT NULL) OR
        (verification_status='SUCCESS' AND verification_completed_at IS NOT NULL AND is_account_holder_name_matched IS TRUE AND provider_transaction_number IS NOT NULL AND btrim(provider_transaction_number) <> '')""",
            name="ck_penny_result",
        ),
        sa.Index(
            "ix_verification_account", "bank_account_id", "verification_requested_at"
        ),
        sa.Index(
            "ux_penny_pending",
            "bank_account_id",
            unique=True,
            postgresql_where=sa.text("verification_status='PENDING'"),
        ),
    )


class BankAccountEvent(Base):
    __tablename__ = "bank_account_activity_history"
    activity_id = pk()
    bank_account_id = fk("bank_accounts.bank_account_id")
    activity_type = string(30)
    performed_by_user_id = sa.Column(sa.BigInteger, sa.ForeignKey("users.user_id"))
    activity_date_time = created()
    __table_args__ = (
        sa.Index("ix_bank_event_account", "bank_account_id", "activity_id"),
    )


BankAccountActivityHistory = BankAccountEvent
