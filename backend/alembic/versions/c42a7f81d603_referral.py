from alembic import op
import sqlalchemy as sa

revision = "c42a7f81d603"
down_revision = "a18f7c3d92b6"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "referral_faqs",
        sa.Column("faq_id", sa.BigInteger(), sa.Identity(always=True), nullable=False),
        sa.Column("question", sa.String(length=300), nullable=False),
        sa.Column("answer", sa.Text(), nullable=False),
        sa.Column("sort_order", sa.Integer(), server_default="0", nullable=False),
        sa.Column(
            "is_active", sa.Boolean(), server_default=sa.text("true"), nullable=False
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
        sa.PrimaryKeyConstraint("faq_id"),
    )
    op.create_table(
        "referral_program",
        sa.Column("program_id", sa.Integer(), autoincrement=False, nullable=False),
        sa.Column(
            "friend_discount_inr", sa.Numeric(precision=18, scale=2), nullable=False
        ),
        sa.Column("monthly_cap_inr", sa.Numeric(precision=18, scale=2), nullable=False),
        sa.Column("milestone_count", sa.Integer(), nullable=False),
        sa.Column(
            "milestone_bonus_inr", sa.Numeric(precision=18, scale=2), nullable=False
        ),
        sa.Column("terms_url", sa.String(length=1024), nullable=True),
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
        sa.CheckConstraint(
            "program_id = 1 AND friend_discount_inr >= 0 AND monthly_cap_inr > 0 AND milestone_count > 0 AND milestone_bonus_inr >= 0",
            name="ck_ref_program",
        ),
        sa.PrimaryKeyConstraint("program_id"),
    )
    op.create_table(
        "referral_tiers",
        sa.Column("tier_id", sa.BigInteger(), sa.Identity(always=True), nullable=False),
        sa.Column("tier_name", sa.String(length=40), nullable=False),
        sa.Column("min_successes", sa.Integer(), nullable=False),
        sa.Column("reward_inr", sa.Numeric(precision=18, scale=2), nullable=False),
        sa.Column("cashback_pct", sa.Numeric(precision=5, scale=2), nullable=True),
        sa.Column("benefits", sa.Text(), nullable=True),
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
            "min_successes > 0 AND reward_inr > 0 AND cashback_pct BETWEEN 0 AND 100",
            name="ck_ref_tier",
        ),
        sa.PrimaryKeyConstraint("tier_id"),
        sa.UniqueConstraint("min_successes"),
        sa.UniqueConstraint("tier_name"),
    )
    op.create_table(
        "referral_codes",
        sa.Column("code_id", sa.BigInteger(), sa.Identity(always=True), nullable=False),
        sa.Column("user_id", sa.BigInteger(), nullable=False),
        sa.Column("code", sa.String(length=32), nullable=False),
        sa.Column(
            "is_active", sa.Boolean(), server_default=sa.text("true"), nullable=False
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
        sa.CheckConstraint("code ~ '^[A-Z0-9]{6,32}$'", name="ck_ref_code_format"),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["users.user_id"],
        ),
        sa.PrimaryKeyConstraint("code_id"),
        sa.UniqueConstraint("code"),
        sa.UniqueConstraint("code_id", "user_id", name="uq_ref_code_owner"),
        sa.UniqueConstraint("user_id", name="uq_ref_code_user"),
    )
    op.create_table(
        "referral_payouts",
        sa.Column(
            "payout_id", sa.BigInteger(), sa.Identity(always=True), nullable=False
        ),
        sa.Column("user_id", sa.BigInteger(), nullable=False),
        sa.Column("amount_inr", sa.Numeric(precision=18, scale=2), nullable=False),
        sa.Column("method", sa.String(length=12), nullable=False),
        sa.Column("request_key", sa.String(length=100), nullable=False),
        sa.Column("provider_ref", sa.String(length=150), nullable=True),
        sa.Column(
            "status", sa.String(length=16), server_default="PENDING", nullable=False
        ),
        sa.Column("paid_at", sa.DateTime(timezone=True), nullable=True),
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
            "(status='PAID' AND paid_at IS NOT NULL AND provider_ref IS NOT NULL) OR (status IN ('PENDING','FAILED') AND paid_at IS NULL)",
            name="ck_ref_paid",
        ),
        sa.CheckConstraint(
            "method IN ('UPI','WALLET') AND amount_inr > 0", name="ck_ref_method"
        ),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["users.user_id"],
        ),
        sa.PrimaryKeyConstraint("payout_id"),
        sa.UniqueConstraint("provider_ref"),
        sa.UniqueConstraint("request_key"),
    )
    op.create_index("ix_ref_payout_user", "referral_payouts", ["user_id"], unique=False)
    op.create_table(
        "referrals",
        sa.Column(
            "referral_id", sa.BigInteger(), sa.Identity(always=True), nullable=False
        ),
        sa.Column("code_id", sa.BigInteger(), nullable=False),
        sa.Column("referrer_id", sa.BigInteger(), nullable=False),
        sa.Column("friend_id", sa.BigInteger(), nullable=True),
        sa.Column("channel", sa.String(length=20), nullable=False),
        sa.Column("masked_contact", sa.String(length=120), nullable=True),
        sa.Column("joined_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("qualified_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column(
            "status", sa.String(length=20), server_default="INVITED", nullable=False
        ),
        sa.Column("activity_type", sa.String(length=16), nullable=True),
        sa.Column("order_ref", sa.String(length=100), nullable=True),
        sa.Column("booking_id", sa.BigInteger(), nullable=True),
        sa.Column("activity_label", sa.String(length=160), nullable=True),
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
            "(status <> 'QUALIFIED' AND qualified_at IS NULL AND activity_type IS NULL AND booking_id IS NULL AND order_ref IS NULL)\n      OR (status='QUALIFIED' AND qualified_at IS NOT NULL AND qualified_at >= joined_at AND activity_type IS NOT NULL AND\n       ((activity_type='ORDER' AND order_ref IS NOT NULL AND btrim(order_ref) <> '' AND booking_id IS NULL)\n       OR (activity_type='BOOKING' AND booking_id IS NOT NULL AND order_ref IS NULL)))",
            name="ck_ref_activity",
        ),
        sa.CheckConstraint(
            "(status='INVITED' AND friend_id IS NULL AND joined_at IS NULL)\n       OR (status IN ('JOINED','QUALIFIED') AND friend_id IS NOT NULL AND joined_at IS NOT NULL)\n       OR (status='CANCELLED' AND ((friend_id IS NULL) = (joined_at IS NULL)))",
            name="ck_ref_stage",
        ),
        sa.CheckConstraint(
            "channel IN ('LINK','QR','WHATSAPP','SMS','EMAIL','TELEGRAM','CODE','OTHER')",
            name="ck_ref_channel",
        ),
        sa.CheckConstraint("friend_id <> referrer_id", name="ck_no_self_referral"),
        sa.ForeignKeyConstraint(
            ["booking_id", "friend_id"],
            ["service_bookings.booking_id", "service_bookings.user_id"],
            name="fk_ref_booking",
        ),
        sa.ForeignKeyConstraint(
            ["code_id", "referrer_id"],
            ["referral_codes.code_id", "referral_codes.user_id"],
            name="fk_ref_owner",
        ),
        sa.ForeignKeyConstraint(
            ["friend_id"],
            ["users.user_id"],
        ),
        sa.PrimaryKeyConstraint("referral_id"),
        sa.UniqueConstraint("booking_id"),
        sa.UniqueConstraint("friend_id", name="uq_ref_friend"),
        sa.UniqueConstraint("order_ref"),
        sa.UniqueConstraint("referral_id", "referrer_id", name="uq_ref_owner"),
    )
    op.create_index(
        "ix_ref_tracker", "referrals", ["referrer_id", "created_at"], unique=False
    )
    op.create_table(
        "referral_rewards",
        sa.Column(
            "reward_id", sa.BigInteger(), sa.Identity(always=True), nullable=False
        ),
        sa.Column("referral_id", sa.BigInteger(), nullable=False),
        sa.Column("user_id", sa.BigInteger(), nullable=False),
        sa.Column("tier_id", sa.BigInteger(), nullable=False),
        sa.Column("amount_inr", sa.Numeric(precision=18, scale=2), nullable=False),
        sa.Column("kind", sa.String(length=12), nullable=False),
        sa.Column(
            "status", sa.String(length=16), server_default="PENDING", nullable=False
        ),
        sa.Column("credited_at", sa.DateTime(timezone=True), nullable=True),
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
            "(status='CREDITED' AND credited_at IS NOT NULL) OR (status IN ('PENDING','CANCELLED') AND credited_at IS NULL)",
            name="ck_reward_status",
        ),
        sa.CheckConstraint(
            "kind IN ('REFERRAL','MILESTONE') AND amount_inr > 0", name="ck_reward_kind"
        ),
        sa.ForeignKeyConstraint(
            ["referral_id", "user_id"],
            ["referrals.referral_id", "referrals.referrer_id"],
            name="fk_reward_owner",
        ),
        sa.ForeignKeyConstraint(
            ["tier_id"],
            ["referral_tiers.tier_id"],
        ),
        sa.PrimaryKeyConstraint("reward_id"),
        sa.UniqueConstraint("referral_id", "kind", name="uq_ref_reward_kind"),
    )
    op.create_index(
        "ix_ref_reward_user", "referral_rewards", ["user_id", "status"], unique=False
    )
    op.create_index(
        "ux_ref_one_milestone",
        "referral_rewards",
        ["user_id"],
        unique=True,
        postgresql_where=sa.text("kind='MILESTONE' AND status <> 'CANCELLED'"),
    )
    op.execute(
        "INSERT INTO referral_program(program_id,friend_discount_inr,monthly_cap_inr,milestone_count,milestone_bonus_inr) VALUES(1,150,10000,25,1000)"
    )
    op.execute(
        """INSERT INTO referral_tiers(tier_name,min_successes,reward_inr,cashback_pct,benefits) VALUES
    ('Bronze',1,150,NULL,'Standard support'),('Silver',6,250,5,'Priority support'),('Gold',21,350,NULL,'VIP support')"""
    )
    op.execute(
        """CREATE FUNCTION check_referral_credit() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN
      IF NEW.status='CREDITED' AND NOT EXISTS (SELECT 1 FROM referrals WHERE referral_id=NEW.referral_id AND status='QUALIFIED') THEN
        RAISE EXCEPTION 'Referral must qualify before credit';
      END IF;
      RETURN NEW;
    END;
    $$"""
    )
    op.execute(
        "CREATE TRIGGER trg_check_referral_credit BEFORE INSERT OR UPDATE ON referral_rewards FOR EACH ROW EXECUTE FUNCTION check_referral_credit()"
    )


def downgrade():
    op.execute("DROP TRIGGER trg_check_referral_credit ON referral_rewards")
    op.execute("DROP FUNCTION check_referral_credit()")
    op.drop_index(
        "ux_ref_one_milestone",
        table_name="referral_rewards",
        postgresql_where=sa.text("kind='MILESTONE' AND status <> 'CANCELLED'"),
    )
    op.drop_index("ix_ref_reward_user", table_name="referral_rewards")
    op.drop_table("referral_rewards")
    op.drop_index("ix_ref_tracker", table_name="referrals")
    op.drop_table("referrals")
    op.drop_index("ix_ref_payout_user", table_name="referral_payouts")
    op.drop_table("referral_payouts")
    op.drop_table("referral_codes")
    op.drop_table("referral_tiers")
    op.drop_table("referral_program")
    op.drop_table("referral_faqs")
