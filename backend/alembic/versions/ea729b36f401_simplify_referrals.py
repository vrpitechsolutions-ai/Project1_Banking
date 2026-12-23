from alembic import op

revision = "ea729b36f401"
down_revision = "ec4b68a012f9"
branch_labels = None
depends_on = None

TABLES = (
    "referral_program_settings",
    "referral_reward_levels",
    "user_referral_codes",
    "customer_referrals",
    "referral_rewards",
    "referral_reward_payments",
)


def upgrade():
    sql = op.execute
    sql("SET LOCAL search_path TO public, pg_catalog")
    sql("SET LOCAL lock_timeout='10s'")
    sql("LOCK TABLE " + ", ".join(TABLES) + " IN ACCESS EXCLUSIVE MODE")
    sql("""DO $$ BEGIN
    IF EXISTS(SELECT FROM referral_rewards WHERE reward_type='MILESTONE') THEN
        RAISE EXCEPTION 'Separate milestone records need reconciliation. No changes applied.';
    END IF;
    IF EXISTS(SELECT FROM referral_reward_payments WHERE payment_status='PENDING') THEN
        RAISE EXCEPTION 'Reconcile pending payments before changing payment tracking.';
    END IF;
    IF EXISTS(SELECT FROM customer_referrals r JOIN referral_rewards w USING(referral_id)
        WHERE w.reward_status='CREDITED' AND r.referral_status<>'QUALIFIED') THEN
        RAISE EXCEPTION 'Review inconsistent credited rewards first.';
    END IF;
    IF EXISTS(SELECT FROM information_schema.columns WHERE table_schema='public' AND table_name='referral_program_settings' AND column_name='terms_url')
    AND EXISTS(SELECT FROM information_schema.columns WHERE table_schema='public' AND table_name='referral_program_settings' AND column_name='terms_and_conditions_url') THEN
        RAISE EXCEPTION 'Two terms columns found; review before continuing.';
    END IF;
    END $$""")
    sql("CREATE SCHEMA referral_archive_ea729b36f401")
    sql("REVOKE ALL ON SCHEMA referral_archive_ea729b36f401 FROM PUBLIC")
    for table in TABLES:
        sql(
            f"CREATE TABLE referral_archive_ea729b36f401.{table} AS TABLE public.{table}"
        )
    sql(
        "ALTER TABLE IF EXISTS public.referral_faqs SET SCHEMA referral_archive_ea729b36f401"
    )
    sql("DROP TRIGGER IF EXISTS trg_check_referral_credit ON referral_rewards")
    sql("DROP FUNCTION IF EXISTS public.check_referral_credit()")
    sql(
        "DELETE FROM referral_rewards w USING customer_referrals r WHERE w.referral_id=r.referral_id AND r.referred_user_id IS NULL"
    )
    sql("DELETE FROM customer_referrals WHERE referred_user_id IS NULL")
    sql(
        "ALTER TABLE referral_program_settings DROP CONSTRAINT ck_ref_program, DROP COLUMN IF EXISTS terms_url, DROP COLUMN IF EXISTS terms_and_conditions_url"
    )
    sql(
        "ALTER TABLE referral_reward_levels DROP CONSTRAINT ck_ref_tier, DROP COLUMN cashback_percentage, DROP COLUMN benefits"
    )
    sql(
        """ALTER TABLE referral_rewards DROP CONSTRAINT fk_reward_owner, DROP CONSTRAINT ck_reward_status,
        DROP CONSTRAINT ck_reward_kind, DROP CONSTRAINT uq_ref_reward_kind,
        DROP COLUMN user_id, DROP COLUMN reward_level_id, DROP COLUMN reward_type, DROP COLUMN credited_at,
        ADD UNIQUE(referral_id), ADD FOREIGN KEY(referral_id) REFERENCES customer_referrals(referral_id)"""
    )
    sql(
        "UPDATE referral_rewards SET reward_status='REJECTED' WHERE reward_status='CANCELLED'"
    )
    sql(
        """ALTER TABLE customer_referrals DROP CONSTRAINT ck_ref_stage, DROP CONSTRAINT ck_ref_activity,
        DROP CONSTRAINT fk_ref_owner, DROP CONSTRAINT fk_ref_booking,
        DROP COLUMN referrer_user_id, DROP COLUMN invitation_channel, DROP COLUMN masked_contact,
        DROP COLUMN activity_type, DROP COLUMN order_reference_number, DROP COLUMN booking_id,
        DROP COLUMN activity_label, DROP COLUMN qualified_at,
        ALTER COLUMN referred_user_id SET NOT NULL, ALTER COLUMN referral_status SET DEFAULT 'PENDING',
        ADD FOREIGN KEY(referral_code_id) REFERENCES user_referral_codes(referral_code_id)"""
    )
    sql(
        """UPDATE customer_referrals SET created_at=joined_at,updated_at=greatest(updated_at,joined_at),
        referral_status=CASE referral_status WHEN 'JOINED' THEN 'PENDING' WHEN 'QUALIFIED' THEN 'SUCCESSFUL'
        WHEN 'CANCELLED' THEN 'REJECTED' ELSE referral_status END"""
    )
    sql("ALTER TABLE customer_referrals DROP COLUMN joined_at")
    sql(
        "CREATE INDEX ix_ref_tracker ON customer_referrals(referral_code_id,created_at)"
    )
    sql("ALTER TABLE user_referral_codes DROP CONSTRAINT uq_ref_code_owner")
    sql(
        """ALTER TABLE referral_reward_payments DROP CONSTRAINT ck_ref_paid,DROP CONSTRAINT ck_ref_method,
        DROP COLUMN provider_reference_number,DROP COLUMN paid_at,ALTER COLUMN payment_method TYPE varchar(16)"""
    )
    sql(
        "UPDATE referral_reward_payments SET payment_status='SUCCESSFUL' WHERE payment_status='PAID'"
    )
    op.create_check_constraint(
        "ck_ref_program",
        "referral_program_settings",
        "referral_program_id=1 AND new_user_discount_amount>=0 AND maximum_monthly_reward_amount>0 AND referral_target>0 AND referral_bonus_amount>=0 AND 'NaN'::numeric NOT IN (new_user_discount_amount,maximum_monthly_reward_amount,referral_bonus_amount)",
    )
    op.create_check_constraint(
        "ck_ref_tier",
        "referral_reward_levels",
        "referrals_needed_for_level>0 AND reward_amount_per_referral>0 AND reward_amount_per_referral <> 'NaN'::numeric",
    )
    op.create_check_constraint(
        "ck_ref_method",
        "referral_reward_payments",
        "payment_method IN ('UPI','WALLET','BANK_TRANSFER') AND payment_amount>0 AND payment_amount <> 'NaN'::numeric AND btrim(transaction_reference_number)<>'' AND payment_status IN ('PENDING','SUCCESSFUL','FAILED')",
    )
    op.create_check_constraint(
        "ck_ref_stage",
        "customer_referrals",
        "referral_status IN ('PENDING','SUCCESSFUL','REJECTED')",
    )
    op.create_check_constraint(
        "ck_reward_status",
        "referral_rewards",
        "reward_amount>0 AND reward_amount <> 'NaN'::numeric AND reward_status IN ('PENDING','APPROVED','CREDITED','REJECTED')",
    )
    sql(
        """CREATE FUNCTION public.referral_guard_ea729() RETURNS trigger LANGUAGE plpgsql SET search_path=pg_catalog,public AS $$
    BEGIN
      IF TG_TABLE_NAME='user_referral_codes' THEN
        IF NEW.user_id<>OLD.user_id OR NEW.referral_code_id<>OLD.referral_code_id THEN RAISE EXCEPTION 'Code ownership is fixed'; END IF;
      ELSIF TG_TABLE_NAME='customer_referrals' THEN
        IF TG_OP='UPDATE' THEN
          IF NEW.referral_code_id<>OLD.referral_code_id OR NEW.referred_user_id<>OLD.referred_user_id OR
             (OLD.referral_status='SUCCESSFUL' AND NEW.referral_status<>'SUCCESSFUL') THEN RAISE EXCEPTION 'Cannot reassign referral or reverse qualification'; END IF;
        ELSE
          PERFORM 1 FROM public.user_referral_codes WHERE referral_code_id=NEW.referral_code_id AND is_active AND user_id<>NEW.referred_user_id FOR SHARE;
          IF NOT FOUND THEN RAISE EXCEPTION 'Invalid, inactive or self referral'; END IF;
        END IF;
      ELSE
        IF TG_OP='UPDATE' THEN
          IF NEW.referral_id<>OLD.referral_id OR (OLD.reward_status='CREDITED' AND (NEW.reward_status<>OLD.reward_status OR NEW.reward_amount<>OLD.reward_amount)) THEN
            RAISE EXCEPTION 'Cannot reassign or change credited reward';
          END IF;
        END IF;
        IF NEW.reward_status IN ('APPROVED','CREDITED') THEN
          PERFORM 1 FROM public.customer_referrals WHERE referral_id=NEW.referral_id AND referral_status='SUCCESSFUL' FOR SHARE;
          IF NOT FOUND THEN RAISE EXCEPTION 'Referral must qualify before reward'; END IF;
        END IF;
      END IF;
      RETURN NEW;
    END $$"""
    )
    for table, event in [
        ("user_referral_codes", "UPDATE"),
        ("customer_referrals", "INSERT OR UPDATE"),
        ("referral_rewards", "INSERT OR UPDATE"),
    ]:
        sql(
            f"CREATE TRIGGER referral_guard BEFORE {event} ON {table} FOR EACH ROW EXECUTE FUNCTION public.referral_guard_ea729()"
        )


def downgrade():
    raise RuntimeError(
        "This cleanup cannot reconstruct new invitation and payment history. Restore the pre-upgrade backup in a separate database and reconcile any later writes."
    )
