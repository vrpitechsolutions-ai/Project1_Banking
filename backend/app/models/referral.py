import sqlalchemy as sa
from app.db.session import Base


def pk():
    return sa.Column(sa.BigInteger, sa.Identity(always=True), primary_key=True)


def link(target, unique=False):
    return sa.Column(
        sa.BigInteger, sa.ForeignKey(target), nullable=False, unique=unique
    )


def money():
    return sa.Column(sa.Numeric(18, 2), nullable=False)


def status(length, default):
    return sa.Column(sa.String(length), nullable=False, server_default=default)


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


class ReferralProgram(Record, Base):
    __tablename__ = "referral_program_settings"
    referral_program_id = sa.Column(sa.Integer, primary_key=True, autoincrement=False)
    new_user_discount_amount = money()
    maximum_monthly_reward_amount = money()
    referral_target = sa.Column(sa.Integer, nullable=False)
    referral_bonus_amount = money()
    is_active = sa.Column(sa.Boolean, nullable=False, server_default=sa.false())
    __table_args__ = (
        sa.CheckConstraint(
            "referral_program_id=1 AND new_user_discount_amount>=0 AND maximum_monthly_reward_amount>0 AND referral_target>0 AND referral_bonus_amount>=0 AND 'NaN'::numeric NOT IN (new_user_discount_amount,maximum_monthly_reward_amount,referral_bonus_amount)",
            name="ck_ref_program",
        ),
    )


class ReferralTier(Record, Base):
    __tablename__ = "referral_reward_levels"
    reward_level_id = pk()
    reward_level_name = sa.Column(sa.String(40), nullable=False, unique=True)
    referrals_needed_for_level = sa.Column(sa.Integer, nullable=False, unique=True)
    reward_amount_per_referral = money()
    __table_args__ = (
        sa.CheckConstraint(
            "referrals_needed_for_level>0 AND reward_amount_per_referral>0 AND reward_amount_per_referral <> 'NaN'::numeric",
            name="ck_ref_tier",
        ),
    )


class ReferralCode(Record, Base):
    __tablename__ = "user_referral_codes"
    referral_code_id = pk()
    user_id = link("users.user_id")
    referral_code = sa.Column(sa.String(32), nullable=False, unique=True)
    is_active = sa.Column(sa.Boolean, nullable=False, server_default=sa.true())
    __table_args__ = (
        sa.UniqueConstraint("user_id", name="uq_ref_code_user"),
        sa.CheckConstraint(
            "referral_code ~ '^[A-Z0-9]{6,32}$'", name="ck_ref_code_format"
        ),
    )


class Referral(Record, Base):
    __tablename__ = "customer_referrals"
    referral_id = pk()
    referral_code_id = link("user_referral_codes.referral_code_id")
    referred_user_id = link("users.user_id")
    referral_status = status(20, "PENDING")
    __table_args__ = (
        sa.UniqueConstraint("referred_user_id", name="uq_ref_friend"),
        sa.Index("ix_ref_tracker", "referral_code_id", "created_at"),
        sa.CheckConstraint(
            "referral_status IN ('PENDING','SUCCESSFUL','REJECTED')",
            name="ck_ref_stage",
        ),
    )


class ReferralReward(Record, Base):
    __tablename__ = "referral_rewards"
    referral_reward_id = pk()
    referral_id = link("customer_referrals.referral_id", unique=True)
    reward_amount = money()
    reward_status = status(16, "PENDING")
    __table_args__ = (
        sa.CheckConstraint(
            "reward_amount>0 AND reward_amount <> 'NaN'::numeric AND reward_status IN ('PENDING','APPROVED','CREDITED','REJECTED')",
            name="ck_reward_status",
        ),
    )


class ReferralPayout(Record, Base):
    __tablename__ = "referral_reward_payments"
    referral_payment_id = pk()
    user_id = link("users.user_id")
    payment_amount = money()
    payment_method = sa.Column(sa.String(16), nullable=False)
    transaction_reference_number = sa.Column(
        sa.String(100), unique=True, nullable=False
    )
    payment_status = status(16, "PENDING")
    __table_args__ = (
        sa.Index("ix_ref_payout_user", "user_id"),
        sa.CheckConstraint(
            "payment_method IN ('UPI','WALLET','BANK_TRANSFER') AND payment_amount>0 AND payment_amount <> 'NaN'::numeric AND btrim(transaction_reference_number)<>'' AND payment_status IN ('PENDING','SUCCESSFUL','FAILED')",
            name="ck_ref_method",
        ),
    )


ReferralRewardPayment = ReferralPayout
