from alembic import op
import sqlalchemy as sa

revision = "e59b41d780ac"
down_revision = "c42a7f81d603"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "banks",
        sa.Column("bank_id", sa.BigInteger(), sa.Identity(always=True), nullable=False),
        sa.Column("bank_name", sa.String(length=150), nullable=False),
        sa.Column("bank_code", sa.String(length=4), nullable=False),
        sa.Column("logo_url", sa.String(length=1024), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.CheckConstraint("bank_code ~ '^[A-Z]{4}$'", name="ck_bank_code"),
        sa.PrimaryKeyConstraint("bank_id"),
        sa.UniqueConstraint("bank_code"),
    )
    op.create_table(
        "bank_branches",
        sa.Column(
            "branch_id", sa.BigInteger(), sa.Identity(always=True), nullable=False
        ),
        sa.Column("bank_code", sa.String(length=4), nullable=False),
        sa.Column("ifsc", sa.String(length=11), nullable=False),
        sa.Column("branch_name", sa.String(length=150), nullable=False),
        sa.Column("city", sa.String(length=100), nullable=False),
        sa.Column("state", sa.String(length=100), nullable=False),
        sa.Column(
            "instant_payout_supported",
            sa.Boolean(),
            server_default=sa.text("false"),
            nullable=False,
        ),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.CheckConstraint(
            "ifsc ~ '^[A-Z]{4}0[A-Z0-9]{6}$' AND left(ifsc,4)=bank_code",
            name="ck_branch_ifsc",
        ),
        sa.ForeignKeyConstraint(
            ["bank_code"],
            ["banks.bank_code"],
        ),
        sa.PrimaryKeyConstraint("branch_id"),
        sa.UniqueConstraint("ifsc"),
    )
    op.create_index(
        op.f("ix_bank_branches_bank_code"), "bank_branches", ["bank_code"], unique=False
    )
    op.create_table(
        "bank_accounts",
        sa.Column(
            "account_id", sa.BigInteger(), sa.Identity(always=True), nullable=False
        ),
        sa.Column("user_id", sa.BigInteger(), nullable=False),
        sa.Column("branch_id", sa.BigInteger(), nullable=False),
        sa.Column("holder_name", sa.String(length=120), nullable=False),
        sa.Column("nickname", sa.String(length=60), nullable=True),
        sa.Column("account_type", sa.String(length=12), nullable=False),
        sa.Column("last_four", sa.String(length=4), nullable=False),
        sa.Column("provider", sa.String(length=60), nullable=False),
        sa.Column("account_token", sa.String(length=255), nullable=True),
        sa.Column("account_fingerprint", sa.String(length=128), nullable=True),
        sa.Column(
            "is_primary", sa.Boolean(), server_default=sa.text("false"), nullable=False
        ),
        sa.Column("verified_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("removed_at", sa.DateTime(timezone=True), nullable=True),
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
            "(removed_at IS NULL AND account_token IS NOT NULL AND btrim(account_token) <> '' AND account_fingerprint IS NOT NULL AND btrim(account_fingerprint) <> '') OR\n      (removed_at IS NOT NULL AND account_token IS NULL AND account_fingerprint IS NULL)",
            name="ck_bank_token",
        ),
        sa.CheckConstraint(
            "account_type IN ('SAVINGS','CURRENT')", name="ck_bank_account_type"
        ),
        sa.CheckConstraint("last_four ~ '^[0-9]{4}$'", name="ck_bank_digits"),
        sa.CheckConstraint(
            "NOT is_primary OR (verified_at IS NOT NULL AND removed_at IS NULL)",
            name="ck_primary_verified",
        ),
        sa.ForeignKeyConstraint(
            ["branch_id"],
            ["bank_branches.branch_id"],
        ),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["users.user_id"],
        ),
        sa.PrimaryKeyConstraint("account_id"),
    )
    op.create_index(
        "ux_bank_link",
        "bank_accounts",
        ["user_id", "account_fingerprint"],
        unique=True,
        postgresql_where=sa.text("removed_at IS NULL"),
    )
    op.create_index(
        "ux_bank_primary",
        "bank_accounts",
        ["user_id"],
        unique=True,
        postgresql_where=sa.text("is_primary"),
    )
    op.create_table(
        "bank_account_events",
        sa.Column(
            "event_id", sa.BigInteger(), sa.Identity(always=True), nullable=False
        ),
        sa.Column("account_id", sa.BigInteger(), nullable=False),
        sa.Column("event_type", sa.String(length=30), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.ForeignKeyConstraint(
            ["account_id"],
            ["bank_accounts.account_id"],
        ),
        sa.PrimaryKeyConstraint("event_id"),
    )
    op.create_index(
        "ix_bank_event_account",
        "bank_account_events",
        ["account_id", "event_id"],
        unique=False,
    )
    op.create_table(
        "bank_account_verifications",
        sa.Column(
            "verification_id", sa.BigInteger(), sa.Identity(always=True), nullable=False
        ),
        sa.Column("account_id", sa.BigInteger(), nullable=False),
        sa.Column("request_key", sa.String(length=100), nullable=False),
        sa.Column("provider_reference", sa.String(length=150), nullable=True),
        sa.Column(
            "amount_inr",
            sa.Numeric(precision=10, scale=2),
            server_default="1.00",
            nullable=False,
        ),
        sa.Column(
            "status", sa.String(length=12), server_default="PENDING", nullable=False
        ),
        sa.Column("name_match", sa.Boolean(), nullable=True),
        sa.Column("failure_code", sa.String(length=80), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column("completed_at", sa.DateTime(timezone=True), nullable=True),
        sa.CheckConstraint(
            "(status='PENDING' AND completed_at IS NULL) OR\n        (status='FAILED' AND completed_at IS NOT NULL) OR\n        (status='SUCCESS' AND completed_at IS NOT NULL AND name_match IS TRUE AND provider_reference IS NOT NULL AND btrim(provider_reference) <> '')",
            name="ck_penny_result",
        ),
        sa.CheckConstraint("amount_inr=1.00", name="ck_penny_amount"),
        sa.ForeignKeyConstraint(
            ["account_id"],
            ["bank_accounts.account_id"],
        ),
        sa.PrimaryKeyConstraint("verification_id"),
        sa.UniqueConstraint("provider_reference"),
        sa.UniqueConstraint("request_key"),
    )
    op.create_index(
        "ix_verification_account",
        "bank_account_verifications",
        ["account_id", "created_at"],
        unique=False,
    )
    op.create_index(
        "ux_penny_pending",
        "bank_account_verifications",
        ["account_id"],
        unique=True,
        postgresql_where=sa.text("status='PENDING'"),
    )
    op.execute(
        """CREATE FUNCTION bank_link_guard() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN
      IF TG_OP='INSERT' THEN
        IF NEW.verified_at IS NOT NULL OR NEW.removed_at IS NOT NULL THEN
          RAISE EXCEPTION 'New links must be unverified and active';
        END IF;
      ELSE
        IF OLD.removed_at IS NOT NULL OR
          (NEW.account_id,NEW.user_id,NEW.branch_id,NEW.holder_name,NEW.account_type,NEW.last_four,NEW.provider)
          IS DISTINCT FROM (OLD.account_id,OLD.user_id,OLD.branch_id,OLD.holder_name,OLD.account_type,OLD.last_four,OLD.provider)
        THEN RAISE EXCEPTION 'Link a new account and verify it again'; END IF;
        IF NEW.removed_at IS NOT NULL THEN
          IF OLD.is_primary OR EXISTS(SELECT 1 FROM bank_account_verifications WHERE account_id=OLD.account_id AND status='PENDING')
          THEN RAISE EXCEPTION 'Switch primary or complete pending verification first'; END IF;
          NEW.account_token=NULL;
          NEW.account_fingerprint=NULL;
        ELSIF (NEW.account_token,NEW.account_fingerprint) IS DISTINCT FROM (OLD.account_token,OLD.account_fingerprint)
          THEN RAISE EXCEPTION 'Account identity is immutable'; END IF;
        IF NEW.verified_at IS DISTINCT FROM OLD.verified_at AND
          NOT EXISTS(SELECT 1 FROM bank_account_verifications WHERE account_id=NEW.account_id AND status='SUCCESS' AND completed_at=NEW.verified_at)
          THEN RAISE EXCEPTION 'Successful verification required'; END IF;
        NEW.updated_at=clock_timestamp();
      END IF;
      RETURN NEW;
    END; $$"""
    )
    op.execute(
        "CREATE TRIGGER bank_guard BEFORE INSERT OR UPDATE ON bank_accounts FOR EACH ROW EXECUTE FUNCTION bank_link_guard()"
    )
    op.execute(
        """CREATE FUNCTION bank_attempt_guard() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN
      IF TG_OP='UPDATE' AND (OLD.status <> 'PENDING' OR NEW.account_id <> OLD.account_id OR NEW.request_key <> OLD.request_key)
        THEN RAISE EXCEPTION 'Cannot change a finalized attempt or its identity'; END IF;
      PERFORM 1 FROM bank_accounts WHERE account_id=NEW.account_id AND removed_at IS NULL AND verified_at IS NULL FOR UPDATE;
      IF NOT FOUND THEN RAISE EXCEPTION 'Expected an active unverified account'; END IF;
      RETURN NEW;
    END; $$"""
    )
    op.execute(
        "CREATE TRIGGER bank_attempt BEFORE INSERT OR UPDATE ON bank_account_verifications FOR EACH ROW EXECUTE FUNCTION bank_attempt_guard()"
    )
    op.execute(
        """CREATE FUNCTION bank_verify_success() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN
      UPDATE bank_accounts SET verified_at=NEW.completed_at WHERE account_id=NEW.account_id;
      RETURN NEW;
    END; $$"""
    )
    op.execute(
        "CREATE TRIGGER bank_verified AFTER INSERT OR UPDATE ON bank_account_verifications FOR EACH ROW WHEN (NEW.status='SUCCESS') EXECUTE FUNCTION bank_verify_success()"
    )
    op.execute(
        """CREATE FUNCTION bank_log_change() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN
      IF TG_OP='INSERT' THEN
        INSERT INTO bank_account_events(account_id,event_type) VALUES(NEW.account_id,'ADDED');
      ELSE
        IF NEW.verified_at IS DISTINCT FROM OLD.verified_at THEN INSERT INTO bank_account_events(account_id,event_type) VALUES(NEW.account_id,'VERIFIED'); END IF;
        IF NEW.is_primary <> OLD.is_primary THEN INSERT INTO bank_account_events(account_id,event_type) VALUES(NEW.account_id,CASE WHEN NEW.is_primary THEN 'PRIMARY_SET' ELSE 'PRIMARY_CLEARED' END); END IF;
        IF NEW.nickname IS DISTINCT FROM OLD.nickname THEN INSERT INTO bank_account_events(account_id,event_type) VALUES(NEW.account_id,'RENAMED'); END IF;
        IF NEW.removed_at IS NOT NULL THEN INSERT INTO bank_account_events(account_id,event_type) VALUES(NEW.account_id,'REMOVED'); END IF;
      END IF;
      RETURN NEW;
    END; $$"""
    )
    op.execute(
        "CREATE TRIGGER bank_events AFTER INSERT OR UPDATE ON bank_accounts FOR EACH ROW EXECUTE FUNCTION bank_log_change()"
    )


def downgrade():
    op.execute("DROP TRIGGER bank_events ON bank_accounts")
    op.execute("DROP TRIGGER bank_verified ON bank_account_verifications")
    op.execute("DROP TRIGGER bank_attempt ON bank_account_verifications")
    op.execute("DROP TRIGGER bank_guard ON bank_accounts")
    for function in (
        "bank_log_change",
        "bank_verify_success",
        "bank_attempt_guard",
        "bank_link_guard",
    ):
        op.execute(f"DROP FUNCTION {function}()")
    op.drop_index(
        "ux_penny_pending",
        table_name="bank_account_verifications",
        postgresql_where=sa.text("status='PENDING'"),
    )
    op.drop_index("ix_verification_account", table_name="bank_account_verifications")
    op.drop_table("bank_account_verifications")
    op.drop_index("ix_bank_event_account", table_name="bank_account_events")
    op.drop_table("bank_account_events")
    op.drop_index(
        "ux_bank_primary",
        table_name="bank_accounts",
        postgresql_where=sa.text("is_primary"),
    )
    op.drop_index(
        "ux_bank_link",
        table_name="bank_accounts",
        postgresql_where=sa.text("removed_at IS NULL"),
    )
    op.drop_table("bank_accounts")
    op.drop_index(op.f("ix_bank_branches_bank_code"), table_name="bank_branches")
    op.drop_table("bank_branches")
    op.drop_table("banks")
