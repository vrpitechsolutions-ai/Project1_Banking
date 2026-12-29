from alembic import op

revision = "ec4b68a012f9"
# Verify this parent with alembic heads BEFORE copying into versions.
down_revision = "ac720fd839e1"
branch_labels = None
depends_on = None

TABLES = {
    "referral_codes": "user_referral_codes",
    "referral_payouts": "referral_reward_payments",
    "referral_program": "referral_program_settings",
    "referral_tiers": "referral_reward_levels",
    "referrals": "customer_referrals",
}
COLUMNS = {
    "customer_referrals": {
        "channel": "invitation_channel",
        "code_id": "referral_code_id",
        "friend_id": "referred_user_id",
        "order_ref": "order_reference_number",
        "referrer_id": "referrer_user_id",
        "status": "referral_status",
    },
    "referral_program_settings": {
        "friend_discount_inr": "new_user_discount_amount",
        "milestone_bonus_inr": "referral_bonus_amount",
        "milestone_count": "referral_target",
        "monthly_cap_inr": "maximum_monthly_reward_amount",
        "program_id": "referral_program_id",
    },
    "referral_reward_levels": {
        "cashback_pct": "cashback_percentage",
        "min_successes": "referrals_needed_for_level",
        "reward_inr": "reward_amount_per_referral",
        "tier_id": "reward_level_id",
        "tier_name": "reward_level_name",
    },
    "referral_reward_payments": {
        "amount_inr": "payment_amount",
        "method": "payment_method",
        "payout_id": "referral_payment_id",
        "provider_ref": "provider_reference_number",
        "request_key": "transaction_reference_number",
        "status": "payment_status",
    },
    "referral_rewards": {
        "amount_inr": "reward_amount",
        "kind": "reward_type",
        "reward_id": "referral_reward_id",
        "status": "reward_status",
        "tier_id": "reward_level_id",
    },
    "user_referral_codes": {"code": "referral_code", "code_id": "referral_code_id"},
}


# The old trigger body references names that PostgreSQL does not rewrite.
def _credit_guard(updated):
    table, stage, state = (
        ("customer_referrals", "referral_status", "reward_status")
        if updated
        else ("referrals", "status", "status")
    )
    op.execute(f"""
    CREATE OR REPLACE FUNCTION check_referral_credit() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN
      IF NEW.{state}='CREDITED' AND NOT EXISTS (
        SELECT 1 FROM {table}
        WHERE referral_id=NEW.referral_id AND {stage}='QUALIFIED'
      ) THEN
        RAISE EXCEPTION 'Referral must qualify before credit';
      END IF;
      RETURN NEW;
    END;
    $$""")
    op.execute("DROP TRIGGER IF EXISTS trg_check_referral_credit ON referral_rewards")
    op.execute(
        "CREATE TRIGGER trg_check_referral_credit BEFORE INSERT OR UPDATE ON referral_rewards FOR EACH ROW EXECUTE FUNCTION check_referral_credit()"
    )


def upgrade():
    for old, new in TABLES.items():
        op.rename_table(old, new)
    for table, changes in COLUMNS.items():
        for old, new in changes.items():
            op.alter_column(table, old, new_column_name=new)
    _credit_guard(True)


def downgrade():
    for table, changes in reversed(list(COLUMNS.items())):
        for old, new in reversed(list(changes.items())):
            op.alter_column(table, new, new_column_name=old)
    for old, new in reversed(list(TABLES.items())):
        op.rename_table(new, old)
    _credit_guard(False)
