from alembic import op

revision = "b45a902dc713"
down_revision = "ea729b36f401"
branch_labels = None
depends_on = None


def upgrade():
    op.execute("""SET LOCAL lock_timeout='10s'""")
    op.execute("""SET LOCAL search_path TO public, pg_catalog""")
    op.execute(
        """LOCK TABLE banks,bank_branches,bank_accounts,bank_account_verifications,bank_account_events IN ACCESS EXCLUSIVE MODE"""
    )
    op.execute("""CREATE SCHEMA bank_archive_b45a902dc713""")
    op.execute("""REVOKE ALL ON SCHEMA bank_archive_b45a902dc713 FROM PUBLIC""")
    op.execute(
        """CREATE TABLE bank_archive_b45a902dc713.logos AS SELECT bank_id,logo_url FROM banks WHERE logo_url IS NOT NULL"""
    )
    op.execute(
        """CREATE TABLE bank_archive_b45a902dc713.nicknames AS SELECT account_id,nickname FROM bank_accounts WHERE nickname IS NOT NULL"""
    )
    op.execute("""DROP TRIGGER bank_events ON bank_accounts""")
    op.execute("""DROP TRIGGER bank_verified ON bank_account_verifications""")
    op.execute("""DROP TRIGGER bank_attempt ON bank_account_verifications""")
    op.execute("""DROP TRIGGER bank_guard ON bank_accounts""")
    op.execute("""DROP FUNCTION bank_log_change()""")
    op.execute("""DROP FUNCTION bank_verify_success()""")
    op.execute("""DROP FUNCTION bank_attempt_guard()""")
    op.execute("""DROP FUNCTION bank_link_guard()""")
    op.execute("""ALTER TABLE banks DROP COLUMN logo_url""")
    op.execute(
        """ALTER TABLE banks ADD COLUMN is_active BOOLEAN NOT NULL DEFAULT true, ADD COLUMN updated_at timestamptz"""
    )
    op.execute("""UPDATE banks SET updated_at=created_at""")
    op.execute(
        """ALTER TABLE banks ALTER COLUMN updated_at SET DEFAULT now(), ALTER COLUMN updated_at SET NOT NULL"""
    )
    op.execute(
        """ALTER TABLE bank_branches ADD COLUMN is_active BOOLEAN NOT NULL DEFAULT true, ADD COLUMN updated_at timestamptz"""
    )
    op.execute("""UPDATE bank_branches SET updated_at=created_at""")
    op.execute(
        """ALTER TABLE bank_branches ALTER COLUMN updated_at SET DEFAULT now(), ALTER COLUMN updated_at SET NOT NULL"""
    )
    op.execute(
        """ALTER TABLE bank_branches ADD COLUMN bank_id bigint REFERENCES banks(bank_id)"""
    )
    op.execute(
        """UPDATE bank_branches AS br SET bank_id=b.bank_id FROM banks AS b WHERE b.bank_code=br.bank_code"""
    )
    op.execute(
        """ALTER TABLE bank_branches ALTER COLUMN bank_id SET NOT NULL, DROP CONSTRAINT ck_branch_ifsc, DROP COLUMN bank_code"""
    )
    op.execute("""CREATE INDEX ix_bank_branches_bank_id ON bank_branches(bank_id)""")
    op.execute("""ALTER TABLE bank_accounts DROP COLUMN nickname""")
    op.execute(
        """ALTER TABLE bank_account_events RENAME TO bank_account_activity_history"""
    )
    op.execute("""ALTER TABLE bank_branches RENAME COLUMN ifsc TO ifsc_code""")
    op.execute(
        """ALTER TABLE bank_branches RENAME COLUMN instant_payout_supported TO instant_payment_supported"""
    )
    op.execute(
        """ALTER TABLE bank_accounts RENAME COLUMN account_id TO bank_account_id"""
    )
    op.execute(
        """ALTER TABLE bank_accounts RENAME COLUMN holder_name TO account_holder_name"""
    )
    op.execute(
        """ALTER TABLE bank_accounts RENAME COLUMN last_four TO account_last_four_digits"""
    )
    op.execute(
        """ALTER TABLE bank_accounts RENAME COLUMN provider TO payment_provider_name"""
    )
    op.execute(
        """ALTER TABLE bank_accounts RENAME COLUMN account_token TO bank_account_token"""
    )
    op.execute(
        """ALTER TABLE bank_accounts RENAME COLUMN is_primary TO is_primary_account"""
    )
    op.execute(
        """ALTER TABLE bank_account_verifications RENAME COLUMN account_id TO bank_account_id"""
    )
    op.execute(
        """ALTER TABLE bank_account_verifications RENAME COLUMN request_key TO verification_request_number"""
    )
    op.execute(
        """ALTER TABLE bank_account_verifications RENAME COLUMN provider_reference TO provider_transaction_number"""
    )
    op.execute(
        """ALTER TABLE bank_account_verifications RENAME COLUMN amount_inr TO verification_amount"""
    )
    op.execute(
        """ALTER TABLE bank_account_verifications RENAME COLUMN status TO verification_status"""
    )
    op.execute(
        """ALTER TABLE bank_account_verifications RENAME COLUMN name_match TO is_account_holder_name_matched"""
    )
    op.execute(
        """ALTER TABLE bank_account_verifications RENAME COLUMN failure_code TO verification_failure_reason"""
    )
    op.execute(
        """ALTER TABLE bank_account_verifications RENAME COLUMN created_at TO verification_requested_at"""
    )
    op.execute(
        """ALTER TABLE bank_account_verifications RENAME COLUMN completed_at TO verification_completed_at"""
    )
    op.execute(
        """ALTER TABLE bank_account_activity_history RENAME COLUMN account_id TO bank_account_id"""
    )
    op.execute(
        """ALTER TABLE bank_account_activity_history RENAME COLUMN event_id TO activity_id"""
    )
    op.execute(
        """ALTER TABLE bank_account_activity_history RENAME COLUMN event_type TO activity_type"""
    )
    op.execute(
        """ALTER TABLE bank_account_activity_history RENAME COLUMN created_at TO activity_date_time"""
    )
    op.execute(
        """ALTER TABLE bank_branches ADD CONSTRAINT ck_branch_ifsc CHECK(ifsc_code ~ '^[A-Z]{4}0[A-Z0-9]{6}$')"""
    )
    op.execute(
        """ALTER TABLE bank_account_activity_history ADD COLUMN performed_by_user_id bigint REFERENCES users(user_id)"""
    )
    op.execute(
        """CREATE FUNCTION bank_directory_b45() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_TABLE_NAME='banks' THEN
   IF NEW.bank_code<>OLD.bank_code THEN RAISE EXCEPTION 'Bank code cannot be reassigned'; END IF;
 ELSE
   IF TG_OP='UPDATE' AND (OLD.bank_id,OLD.ifsc_code) IS DISTINCT FROM (NEW.bank_id,NEW.ifsc_code)
     THEN RAISE EXCEPTION 'Create a new branch for a different IFSC'; END IF;
   PERFORM 1 FROM public.banks WHERE bank_id=NEW.bank_id AND bank_code=left(NEW.ifsc_code,4) FOR SHARE;
   IF NOT FOUND THEN RAISE EXCEPTION 'IFSC does not match bank'; END IF;
 END IF;
 NEW.updated_at=clock_timestamp();
 RETURN NEW;
END $$"""
    )
    op.execute(
        """CREATE TRIGGER bank_directory BEFORE UPDATE ON banks FOR EACH ROW EXECUTE FUNCTION bank_directory_b45()"""
    )
    op.execute(
        """CREATE TRIGGER branch_directory BEFORE INSERT OR UPDATE ON bank_branches FOR EACH ROW EXECUTE FUNCTION bank_directory_b45()"""
    )
    op.execute(
        """CREATE FUNCTION bank_link_guard() RETURNS trigger LANGUAGE plpgsql SET search_path=pg_catalog,public AS $$
    BEGIN
      IF TG_OP='INSERT' THEN
        PERFORM 1 FROM public.bank_branches br JOIN public.banks b ON b.bank_id=br.bank_id
            WHERE br.branch_id=NEW.branch_id AND br.is_active AND b.is_active FOR SHARE OF br,b;
          IF NOT FOUND THEN RAISE EXCEPTION 'Bank or branch unavailable for new links'; END IF;
          IF NEW.verified_at IS NOT NULL OR NEW.removed_at IS NOT NULL THEN
          RAISE EXCEPTION 'New links must be unverified and active';
        END IF;
      ELSE
        IF OLD.removed_at IS NOT NULL OR
          (NEW.bank_account_id,NEW.user_id,NEW.branch_id,NEW.account_holder_name,NEW.account_type,NEW.account_last_four_digits,NEW.payment_provider_name)
          IS DISTINCT FROM (OLD.bank_account_id,OLD.user_id,OLD.branch_id,OLD.account_holder_name,OLD.account_type,OLD.account_last_four_digits,OLD.payment_provider_name)
        THEN RAISE EXCEPTION 'Link a new account and verify it again'; END IF;
        IF NEW.removed_at IS NOT NULL THEN
          IF OLD.is_primary_account OR EXISTS(SELECT 1 FROM bank_account_verifications WHERE bank_account_id=OLD.bank_account_id AND verification_status='PENDING')
          THEN RAISE EXCEPTION 'Switch primary or complete pending verification first'; END IF;
          NEW.bank_account_token=NULL;
          NEW.account_fingerprint=NULL;
        ELSIF (NEW.bank_account_token,NEW.account_fingerprint) IS DISTINCT FROM (OLD.bank_account_token,OLD.account_fingerprint)
          THEN RAISE EXCEPTION 'Account identity is immutable'; END IF;
        IF NEW.verified_at IS DISTINCT FROM OLD.verified_at AND
          NOT EXISTS(SELECT 1 FROM bank_account_verifications WHERE bank_account_id=NEW.bank_account_id AND verification_status='SUCCESS' AND verification_completed_at=NEW.verified_at)
          THEN RAISE EXCEPTION 'Successful verification required'; END IF;
        NEW.updated_at=clock_timestamp();
      END IF;
      RETURN NEW;
    END; $$"""
    )
    op.execute(
        """CREATE TRIGGER bank_guard BEFORE INSERT OR UPDATE ON bank_accounts FOR EACH ROW EXECUTE FUNCTION bank_link_guard()"""
    )
    op.execute(
        """CREATE FUNCTION bank_attempt_guard() RETURNS trigger LANGUAGE plpgsql SET search_path=pg_catalog,public AS $$
    BEGIN
      IF TG_OP='UPDATE' AND (OLD.verification_status <> 'PENDING' OR NEW.bank_account_id <> OLD.bank_account_id OR NEW.verification_request_number <> OLD.verification_request_number)
        THEN RAISE EXCEPTION 'Cannot change a finalized attempt or its identity'; END IF;
      PERFORM 1 FROM bank_accounts WHERE bank_account_id=NEW.bank_account_id AND removed_at IS NULL AND verified_at IS NULL FOR UPDATE;
      IF NOT FOUND THEN RAISE EXCEPTION 'Expected an active unverified account'; END IF;
      IF TG_OP='INSERT' AND EXISTS (SELECT FROM public.bank_account_verifications WHERE bank_account_id=NEW.bank_account_id AND verification_status='PENDING')
        THEN RAISE EXCEPTION 'Complete the pending verification first'; END IF;
      IF NEW.verification_status='FAILED' AND NULLIF(btrim(NEW.verification_failure_reason),'') IS NULL THEN RAISE EXCEPTION 'Failure reason required'; END IF;
      IF NEW.verification_status<>'FAILED' AND NEW.verification_failure_reason IS NOT NULL THEN RAISE EXCEPTION 'Failure reason only applies to FAILED'; END IF;
      RETURN NEW;
    END; $$"""
    )
    op.execute(
        """CREATE TRIGGER bank_attempt BEFORE INSERT OR UPDATE ON bank_account_verifications FOR EACH ROW EXECUTE FUNCTION bank_attempt_guard()"""
    )
    op.execute(
        """CREATE FUNCTION bank_verify_success() RETURNS trigger LANGUAGE plpgsql SET search_path=pg_catalog,public AS $$
    BEGIN
      UPDATE bank_accounts SET verified_at=NEW.verification_completed_at WHERE bank_account_id=NEW.bank_account_id;
      RETURN NEW;
    END; $$"""
    )
    op.execute(
        """CREATE TRIGGER bank_verified AFTER INSERT OR UPDATE ON bank_account_verifications FOR EACH ROW WHEN (NEW.verification_status='SUCCESS') EXECUTE FUNCTION bank_verify_success()"""
    )
    op.execute(
        """CREATE FUNCTION bank_log_change() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE actor bigint := NULLIF(current_setting('app.actor_user_id',true),'')::bigint;
BEGIN
 IF TG_OP='INSERT' THEN
    INSERT INTO public.bank_account_activity_history(bank_account_id,activity_type,performed_by_user_id)
    VALUES(NEW.bank_account_id,'ACCOUNT_ADDED',actor);
 ELSE
    IF NEW.verified_at IS DISTINCT FROM OLD.verified_at THEN
      INSERT INTO public.bank_account_activity_history(bank_account_id,activity_type)
      VALUES(NEW.bank_account_id,'VERIFICATION_SUCCESSFUL');
    END IF;
    IF NEW.is_primary_account<>OLD.is_primary_account THEN
      INSERT INTO public.bank_account_activity_history(bank_account_id,activity_type,performed_by_user_id)
      VALUES(NEW.bank_account_id,CASE WHEN NEW.is_primary_account THEN 'PRIMARY_ACCOUNT_SET' ELSE 'PRIMARY_ACCOUNT_REMOVED' END,actor);
    END IF;
    IF NEW.removed_at IS DISTINCT FROM OLD.removed_at THEN
      INSERT INTO public.bank_account_activity_history(bank_account_id,activity_type,performed_by_user_id)
      VALUES(NEW.bank_account_id,'ACCOUNT_REMOVED',actor);
    END IF;
 END IF;
 RETURN NEW;
END $$"""
    )
    op.execute(
        """CREATE TRIGGER bank_events AFTER INSERT OR UPDATE ON bank_accounts FOR EACH ROW EXECUTE FUNCTION bank_log_change()"""
    )


def downgrade():
    raise RuntimeError(
        "Restore the pre-upgrade backup separately and reconcile later writes. The old schema cannot retain actor and availability data."
    )
