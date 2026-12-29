"""Restore application triggers from verified database."""

from alembic import op

revision = 'eeb69e26e782'
down_revision = "58ae0b8188c8"
branch_labels = None
depends_on = None

FUNCTIONS = ['CREATE OR REPLACE FUNCTION public.bank_attempt_guard()\n'
 ' RETURNS trigger\n'
 ' LANGUAGE plpgsql\n'
 " SET search_path TO 'pg_catalog', 'public'\n"
 'AS $function$\n'
 '    BEGIN\n'
 "      IF TG_OP='UPDATE' AND (OLD.verification_status <> 'PENDING' OR "
 'NEW.bank_account_id <> OLD.bank_account_id OR '
 'NEW.verification_request_number <> OLD.verification_request_number)\n'
 "        THEN RAISE EXCEPTION 'Cannot change a finalized attempt or its "
 "identity'; END IF;\n"
 '      PERFORM 1 FROM bank_accounts WHERE bank_account_id=NEW.bank_account_id '
 'AND removed_at IS NULL AND verified_at IS NULL FOR UPDATE;\n'
 "      IF NOT FOUND THEN RAISE EXCEPTION 'Expected an active unverified "
 "account'; END IF;\n"
 "      IF TG_OP='INSERT' AND EXISTS (SELECT FROM "
 'public.bank_account_verifications WHERE bank_account_id=NEW.bank_account_id '
 "AND verification_status='PENDING')\n"
 "        THEN RAISE EXCEPTION 'Complete the pending verification first'; END "
 'IF;\n'
 "      IF NEW.verification_status='FAILED' AND "
 "NULLIF(btrim(NEW.verification_failure_reason),'') IS NULL THEN RAISE "
 "EXCEPTION 'Failure reason required'; END IF;\n"
 "      IF NEW.verification_status<>'FAILED' AND "
 "NEW.verification_failure_reason IS NOT NULL THEN RAISE EXCEPTION 'Failure "
 "reason only applies to FAILED'; END IF;\n"
 '      RETURN NEW;\n'
 '    END; $function$\n',
 'CREATE OR REPLACE FUNCTION public.bank_verify_success()\n'
 ' RETURNS trigger\n'
 ' LANGUAGE plpgsql\n'
 " SET search_path TO 'pg_catalog', 'public'\n"
 'AS $function$\n'
 '    BEGIN\n'
 '      UPDATE bank_accounts SET verified_at=NEW.verification_completed_at '
 'WHERE bank_account_id=NEW.bank_account_id;\n'
 '      RETURN NEW;\n'
 '    END; $function$\n',
 'CREATE OR REPLACE FUNCTION public.bank_log_change()\n'
 ' RETURNS trigger\n'
 ' LANGUAGE plpgsql\n'
 'AS $function$\n'
 'DECLARE actor bigint := '
 "NULLIF(current_setting('app.actor_user_id',true),'')::bigint;\n"
 'BEGIN\n'
 " IF TG_OP='INSERT' THEN\n"
 '    INSERT INTO '
 'public.bank_account_activity_history(bank_account_id,activity_type,performed_by_user_id)\n'
 "    VALUES(NEW.bank_account_id,'ACCOUNT_ADDED',actor);\n"
 ' ELSE\n'
 '    IF NEW.verified_at IS DISTINCT FROM OLD.verified_at THEN\n'
 '      INSERT INTO '
 'public.bank_account_activity_history(bank_account_id,activity_type)\n'
 "      VALUES(NEW.bank_account_id,'VERIFICATION_SUCCESSFUL');\n"
 '    END IF;\n'
 '    IF NEW.is_primary_account<>OLD.is_primary_account THEN\n'
 '      INSERT INTO '
 'public.bank_account_activity_history(bank_account_id,activity_type,performed_by_user_id)\n'
 '      VALUES(NEW.bank_account_id,CASE WHEN NEW.is_primary_account THEN '
 "'PRIMARY_ACCOUNT_SET' ELSE 'PRIMARY_ACCOUNT_REMOVED' END,actor);\n"
 '    END IF;\n'
 '    IF NEW.removed_at IS DISTINCT FROM OLD.removed_at THEN\n'
 '      INSERT INTO '
 'public.bank_account_activity_history(bank_account_id,activity_type,performed_by_user_id)\n'
 "      VALUES(NEW.bank_account_id,'ACCOUNT_REMOVED',actor);\n"
 '    END IF;\n'
 ' END IF;\n'
 ' RETURN NEW;\n'
 'END $function$\n',
 'CREATE OR REPLACE FUNCTION public.bank_link_guard()\n'
 ' RETURNS trigger\n'
 ' LANGUAGE plpgsql\n'
 " SET search_path TO 'pg_catalog', 'public'\n"
 'AS $function$\n'
 '    BEGIN\n'
 "      IF TG_OP='INSERT' THEN\n"
 '        PERFORM 1 FROM public.bank_branches br JOIN public.banks b ON '
 'b.bank_id=br.bank_id\n'
 '            WHERE br.branch_id=NEW.branch_id AND br.is_active AND '
 'b.is_active FOR SHARE OF br,b;\n'
 "          IF NOT FOUND THEN RAISE EXCEPTION 'Bank or branch unavailable for "
 "new links'; END IF;\n"
 '          IF NEW.verified_at IS NOT NULL OR NEW.removed_at IS NOT NULL THEN\n'
 "          RAISE EXCEPTION 'New links must be unverified and active';\n"
 '        END IF;\n'
 '      ELSE\n'
 '        IF OLD.removed_at IS NOT NULL OR\n'
 '          '
 '(NEW.bank_account_id,NEW.user_id,NEW.branch_id,NEW.account_holder_name,NEW.account_type,NEW.account_last_four_digits,NEW.payment_provider_name)\n'
 '          IS DISTINCT FROM '
 '(OLD.bank_account_id,OLD.user_id,OLD.branch_id,OLD.account_holder_name,OLD.account_type,OLD.account_last_four_digits,OLD.payment_provider_name)\n'
 "        THEN RAISE EXCEPTION 'Link a new account and verify it again'; END "
 'IF;\n'
 '        IF NEW.removed_at IS NOT NULL THEN\n'
 '          IF OLD.is_primary_account OR EXISTS(SELECT 1 FROM '
 'bank_account_verifications WHERE bank_account_id=OLD.bank_account_id AND '
 "verification_status='PENDING')\n"
 "          THEN RAISE EXCEPTION 'Switch primary or complete pending "
 "verification first'; END IF;\n"
 '          NEW.bank_account_token=NULL;\n'
 '          NEW.account_fingerprint=NULL;\n'
 '        ELSIF (NEW.bank_account_token,NEW.account_fingerprint) IS DISTINCT '
 'FROM (OLD.bank_account_token,OLD.account_fingerprint)\n'
 "          THEN RAISE EXCEPTION 'Account identity is immutable'; END IF;\n"
 '        IF NEW.verified_at IS DISTINCT FROM OLD.verified_at AND\n'
 '          NOT EXISTS(SELECT 1 FROM bank_account_verifications WHERE '
 "bank_account_id=NEW.bank_account_id AND verification_status='SUCCESS' AND "
 'verification_completed_at=NEW.verified_at)\n'
 "          THEN RAISE EXCEPTION 'Successful verification required'; END IF;\n"
 '        NEW.updated_at=clock_timestamp();\n'
 '      END IF;\n'
 '      RETURN NEW;\n'
 '    END; $function$\n',
 'CREATE OR REPLACE FUNCTION public.bank_directory_b45()\n'
 ' RETURNS trigger\n'
 ' LANGUAGE plpgsql\n'
 'AS $function$\n'
 'BEGIN\n'
 " IF TG_TABLE_NAME='banks' THEN\n"
 "   IF NEW.bank_code<>OLD.bank_code THEN RAISE EXCEPTION 'Bank code cannot be "
 "reassigned'; END IF;\n"
 ' ELSE\n'
 "   IF TG_OP='UPDATE' AND (OLD.bank_id,OLD.ifsc_code) IS DISTINCT FROM "
 '(NEW.bank_id,NEW.ifsc_code)\n'
 "     THEN RAISE EXCEPTION 'Create a new branch for a different IFSC'; END "
 'IF;\n'
 '   PERFORM 1 FROM public.banks WHERE bank_id=NEW.bank_id AND '
 'bank_code=left(NEW.ifsc_code,4) FOR SHARE;\n'
 "   IF NOT FOUND THEN RAISE EXCEPTION 'IFSC does not match bank'; END IF;\n"
 ' END IF;\n'
 ' NEW.updated_at=clock_timestamp();\n'
 ' RETURN NEW;\n'
 'END $function$\n',
 'CREATE OR REPLACE FUNCTION public.referral_guard_ea729()\n'
 ' RETURNS trigger\n'
 ' LANGUAGE plpgsql\n'
 " SET search_path TO 'pg_catalog', 'public'\n"
 'AS $function$\n'
 '    BEGIN\n'
 "      IF TG_TABLE_NAME='user_referral_codes' THEN\n"
 '        IF NEW.user_id<>OLD.user_id OR '
 "NEW.referral_code_id<>OLD.referral_code_id THEN RAISE EXCEPTION 'Code "
 "ownership is fixed'; END IF;\n"
 "      ELSIF TG_TABLE_NAME='customer_referrals' THEN\n"
 "        IF TG_OP='UPDATE' THEN\n"
 '          IF NEW.referral_code_id<>OLD.referral_code_id OR '
 'NEW.referred_user_id<>OLD.referred_user_id OR\n'
 "             (OLD.referral_status='SUCCESSFUL' AND "
 "NEW.referral_status<>'SUCCESSFUL') THEN RAISE EXCEPTION 'Cannot reassign "
 "referral or reverse qualification'; END IF;\n"
 '        ELSE\n'
 '          PERFORM 1 FROM public.user_referral_codes WHERE '
 'referral_code_id=NEW.referral_code_id AND is_active AND '
 'user_id<>NEW.referred_user_id FOR SHARE;\n'
 "          IF NOT FOUND THEN RAISE EXCEPTION 'Invalid, inactive or self "
 "referral'; END IF;\n"
 '        END IF;\n'
 '      ELSE\n'
 "        IF TG_OP='UPDATE' THEN\n"
 '          IF NEW.referral_id<>OLD.referral_id OR '
 "(OLD.reward_status='CREDITED' AND (NEW.reward_status<>OLD.reward_status OR "
 'NEW.reward_amount<>OLD.reward_amount)) THEN\n'
 "            RAISE EXCEPTION 'Cannot reassign or change credited reward';\n"
 '          END IF;\n'
 '        END IF;\n'
 "        IF NEW.reward_status IN ('APPROVED','CREDITED') THEN\n"
 '          PERFORM 1 FROM public.customer_referrals WHERE '
 "referral_id=NEW.referral_id AND referral_status='SUCCESSFUL' FOR SHARE;\n"
 "          IF NOT FOUND THEN RAISE EXCEPTION 'Referral must qualify before "
 "reward'; END IF;\n"
 '        END IF;\n'
 '      END IF;\n'
 '      RETURN NEW;\n'
 '    END $function$\n',
 'CREATE OR REPLACE FUNCTION public.digital_guard_d824()\n'
 ' RETURNS trigger\n'
 ' LANGUAGE plpgsql\n'
 " SET search_path TO 'pg_catalog', 'public'\n"
 'AS $function$\n'
 '    DECLARE target bigint; typ text;\n'
 '    BEGIN\n'
 "      IF TG_OP='UPDATE' THEN NEW.updated_at=clock_timestamp(); END IF;\n"
 "      IF TG_TABLE_NAME='digital_service_plans' THEN\n"
 "        IF TG_OP='UPDATE' AND NEW.plan_type<>OLD.plan_type THEN RAISE "
 "EXCEPTION 'Create a new plan to change type'; END IF;\n"
 "      ELSIF TG_TABLE_NAME='flight_schedules' THEN\n"
 '        PERFORM 1 FROM digital_service_plans WHERE plan_id=NEW.plan_id AND '
 "plan_type='FLIGHT' FOR SHARE;\n"
 "        IF NOT FOUND THEN RAISE EXCEPTION 'Flight plan required'; END IF;\n"
 "      ELSIF TG_TABLE_NAME='digital_service_orders' THEN\n"
 "        IF TG_OP='UPDATE' AND "
 '(NEW.user_id,NEW.plan_id,NEW.service_type,NEW.flight_schedule_id,NEW.coupon_id,NEW.order_request_number)\n'
 '           IS DISTINCT FROM '
 '(OLD.user_id,OLD.plan_id,OLD.service_type,OLD.flight_schedule_id,OLD.coupon_id,OLD.order_request_number)\n'
 "          THEN RAISE EXCEPTION 'Order identity cannot change'; END IF;\n"
 "      ELSIF TG_TABLE_NAME='digital_service_subscriptions' THEN\n"
 '        SELECT service_type INTO typ FROM digital_service_orders WHERE '
 'order_id=NEW.order_id FOR SHARE;\n'
 '        IF typ IS NULL OR typ NOT IN '
 "('PREPAID','POSTPAID','OTT','DTH','PROFESSIONAL') THEN RAISE EXCEPTION "
 "'Subscription order required'; END IF;\n"
 "      ELSIF TG_TABLE_NAME='flight_bookings' THEN\n"
 '        SELECT flight_schedule_id INTO target FROM digital_service_orders '
 "WHERE order_id=NEW.order_id AND service_type='FLIGHT' FOR SHARE;\n"
 "        IF target IS NULL THEN RAISE EXCEPTION 'Flight order required'; END "
 'IF;\n'
 "        IF TG_OP='INSERT' AND NEW.booking_status<>'CANCELLED' THEN\n"
 '          UPDATE flight_schedules SET '
 'available_seats=available_seats-NEW.total_passengers\n'
 '          WHERE flight_schedule_id=target AND flight_status IN '
 "('SCHEDULED','DELAYED') AND available_seats>=NEW.total_passengers;\n"
 "          IF NOT FOUND THEN RAISE EXCEPTION 'Flight unavailable or "
 "insufficient seats'; END IF;\n"
 "        ELSIF TG_OP='UPDATE' THEN\n"
 '          IF NEW.order_id<>OLD.order_id OR '
 'NEW.total_passengers<>OLD.total_passengers OR\n'
 "            (OLD.booking_status='CANCELLED' AND "
 "NEW.booking_status<>'CANCELLED') THEN RAISE EXCEPTION 'Invalid booking "
 "change'; END IF;\n"
 "          IF OLD.booking_status<>'CANCELLED' AND "
 "NEW.booking_status='CANCELLED' THEN\n"
 '            UPDATE flight_schedules SET '
 'available_seats=available_seats+OLD.total_passengers WHERE '
 'flight_schedule_id=target;\n'
 '          END IF;\n'
 '        END IF;\n'
 '      END IF;\n'
 '      RETURN NEW;\n'
 '    END $function$\n',
 'CREATE OR REPLACE FUNCTION public.coupon_guard_d824()\n'
 ' RETURNS trigger\n'
 ' LANGUAGE plpgsql\n'
 " SET search_path TO 'pg_catalog', 'public'\n"
 'AS $function$\n'
 '    DECLARE c record; category text; all_count bigint; user_count bigint;\n'
 '    BEGIN\n'
 "      IF NEW.coupon_id IS NULL OR NEW.order_status IN ('FAILED','CANCELLED') "
 'THEN RETURN NEW; END IF;\n'
 "      IF TG_OP='UPDATE' AND OLD.order_status NOT IN ('FAILED','CANCELLED') "
 'THEN\n'
 '        IF (NEW.discount_amount,NEW.original_amount) IS DISTINCT FROM '
 "(OLD.discount_amount,OLD.original_amount) THEN RAISE EXCEPTION 'Coupon order "
 "amount cannot change'; END IF;\n"
 '        RETURN NEW;\n'
 '      END IF;\n'
 '      SELECT * INTO STRICT c FROM digital_service_coupons WHERE '
 'coupon_id=NEW.coupon_id FOR NO KEY UPDATE;\n'
 '      SELECT d.service_category INTO category FROM digital_service_plans p '
 'JOIN digital_service_providers d USING(provider_id) WHERE '
 'p.plan_id=NEW.plan_id;\n'
 '      IF NOT c.is_active OR clock_timestamp()<c.coupon_valid_from OR '
 'clock_timestamp()>=c.coupon_valid_until OR\n'
 "          (c.eligible_service_category<>'ALL' AND "
 'c.eligible_service_category IS DISTINCT FROM category) OR\n'
 '          NEW.original_amount<c.minimum_order_amount OR '
 'NEW.discount_amount<>c.discount_amount THEN\n'
 "         RAISE EXCEPTION 'Coupon not applicable'; END IF;\n"
 '      SELECT count(*),count(*) FILTER(WHERE user_id=NEW.user_id) INTO '
 'all_count,user_count FROM digital_service_orders\n'
 '          WHERE coupon_id=NEW.coupon_id AND order_status NOT IN '
 "('FAILED','CANCELLED');\n"
 '      IF all_count>c.total_coupon_usage_limit OR '
 "user_count>c.coupon_usage_limit_per_user THEN RAISE EXCEPTION 'Coupon limit "
 "exceeded'; END IF;\n"
 '      RETURN NEW;\n'
 '    END $function$\n',
 'CREATE OR REPLACE FUNCTION public.keep_booking_d824()\n'
 ' RETURNS trigger\n'
 ' LANGUAGE plpgsql\n'
 'AS $function$\n'
 "    BEGIN RAISE EXCEPTION 'Cancel a booking instead of deleting it'; END "
 '$function$\n',
 'CREATE OR REPLACE FUNCTION public.support_ticket_clock_40()\n'
 ' RETURNS trigger\n'
 ' LANGUAGE plpgsql\n'
 'AS $function$\n'
 '    BEGIN NEW.updated_at=clock_timestamp(); RETURN NEW; END; $function$\n',
 'CREATE OR REPLACE FUNCTION public.sync_ticket_update()\n'
 ' RETURNS trigger\n'
 ' LANGUAGE plpgsql\n'
 'AS $function$\n'
 '    BEGIN UPDATE support_tickets SET ticket_status=NEW.ticket_status WHERE '
 'ticket_id=NEW.ticket_id; RETURN NEW; END; $function$\n']

TRIGGERS = ['CREATE TRIGGER bank_attempt BEFORE INSERT OR UPDATE ON '
 'bank_account_verifications FOR EACH ROW EXECUTE FUNCTION '
 'bank_attempt_guard()',
 'CREATE TRIGGER bank_verified AFTER INSERT OR UPDATE ON '
 'bank_account_verifications FOR EACH ROW WHEN (new.verification_status::text '
 "= 'SUCCESS'::text) EXECUTE FUNCTION bank_verify_success()",
 'CREATE TRIGGER bank_events AFTER INSERT OR UPDATE ON bank_accounts FOR EACH '
 'ROW EXECUTE FUNCTION bank_log_change()',
 'CREATE TRIGGER bank_guard BEFORE INSERT OR UPDATE ON bank_accounts FOR EACH '
 'ROW EXECUTE FUNCTION bank_link_guard()',
 'CREATE TRIGGER branch_directory BEFORE INSERT OR UPDATE ON bank_branches FOR '
 'EACH ROW EXECUTE FUNCTION bank_directory_b45()',
 'CREATE TRIGGER bank_directory BEFORE UPDATE ON banks FOR EACH ROW EXECUTE '
 'FUNCTION bank_directory_b45()',
 'CREATE TRIGGER referral_guard BEFORE INSERT OR UPDATE ON customer_referrals '
 'FOR EACH ROW EXECUTE FUNCTION referral_guard_ea729()',
 'CREATE TRIGGER digital_guard BEFORE INSERT OR UPDATE ON '
 'digital_service_coupons FOR EACH ROW EXECUTE FUNCTION digital_guard_d824()',
 'CREATE TRIGGER digital_coupon_usage AFTER INSERT OR UPDATE ON '
 'digital_service_orders FOR EACH ROW EXECUTE FUNCTION coupon_guard_d824()',
 'CREATE TRIGGER digital_guard BEFORE INSERT OR UPDATE ON '
 'digital_service_orders FOR EACH ROW EXECUTE FUNCTION digital_guard_d824()',
 'CREATE TRIGGER digital_guard BEFORE INSERT OR UPDATE ON '
 'digital_service_plans FOR EACH ROW EXECUTE FUNCTION digital_guard_d824()',
 'CREATE TRIGGER digital_guard BEFORE INSERT OR UPDATE ON '
 'digital_service_providers FOR EACH ROW EXECUTE FUNCTION digital_guard_d824()',
 'CREATE TRIGGER digital_guard BEFORE INSERT OR UPDATE ON '
 'digital_service_subscriptions FOR EACH ROW EXECUTE FUNCTION '
 'digital_guard_d824()',
 'CREATE TRIGGER digital_booking_history BEFORE DELETE ON flight_bookings FOR '
 'EACH ROW EXECUTE FUNCTION keep_booking_d824()',
 'CREATE TRIGGER digital_guard BEFORE UPDATE ON flight_bookings FOR EACH ROW '
 'EXECUTE FUNCTION digital_guard_d824()',
 'CREATE TRIGGER digital_reserve AFTER INSERT ON flight_bookings FOR EACH ROW '
 'EXECUTE FUNCTION digital_guard_d824()',
 'CREATE TRIGGER digital_guard BEFORE INSERT OR UPDATE ON flight_schedules FOR '
 'EACH ROW EXECUTE FUNCTION digital_guard_d824()',
 'CREATE TRIGGER referral_guard BEFORE INSERT OR UPDATE ON referral_rewards '
 'FOR EACH ROW EXECUTE FUNCTION referral_guard_ea729()',
 'CREATE TRIGGER support_ticket_clock_40 BEFORE UPDATE ON support_tickets FOR '
 'EACH ROW EXECUTE FUNCTION support_ticket_clock_40()',
 'CREATE TRIGGER ticket_follow_up AFTER INSERT ON ticket_updates FOR EACH ROW '
 'EXECUTE FUNCTION sync_ticket_update()',
 'CREATE TRIGGER referral_guard BEFORE UPDATE ON user_referral_codes FOR EACH '
 'ROW EXECUTE FUNCTION referral_guard_ea729()']

DROP_STATEMENTS = ['DROP TRIGGER "referral_guard" ON public."user_referral_codes"',
 'DROP TRIGGER "ticket_follow_up" ON public."ticket_updates"',
 'DROP TRIGGER "support_ticket_clock_40" ON public."support_tickets"',
 'DROP TRIGGER "referral_guard" ON public."referral_rewards"',
 'DROP TRIGGER "digital_guard" ON public."flight_schedules"',
 'DROP TRIGGER "digital_reserve" ON public."flight_bookings"',
 'DROP TRIGGER "digital_guard" ON public."flight_bookings"',
 'DROP TRIGGER "digital_booking_history" ON public."flight_bookings"',
 'DROP TRIGGER "digital_guard" ON public."digital_service_subscriptions"',
 'DROP TRIGGER "digital_guard" ON public."digital_service_providers"',
 'DROP TRIGGER "digital_guard" ON public."digital_service_plans"',
 'DROP TRIGGER "digital_guard" ON public."digital_service_orders"',
 'DROP TRIGGER "digital_coupon_usage" ON public."digital_service_orders"',
 'DROP TRIGGER "digital_guard" ON public."digital_service_coupons"',
 'DROP TRIGGER "referral_guard" ON public."customer_referrals"',
 'DROP TRIGGER "bank_directory" ON public."banks"',
 'DROP TRIGGER "branch_directory" ON public."bank_branches"',
 'DROP TRIGGER "bank_guard" ON public."bank_accounts"',
 'DROP TRIGGER "bank_events" ON public."bank_accounts"',
 'DROP TRIGGER "bank_verified" ON public."bank_account_verifications"',
 'DROP TRIGGER "bank_attempt" ON public."bank_account_verifications"',
 'DROP FUNCTION public."bank_attempt_guard"()',
 'DROP FUNCTION public."bank_verify_success"()',
 'DROP FUNCTION public."bank_log_change"()',
 'DROP FUNCTION public."bank_link_guard"()',
 'DROP FUNCTION public."bank_directory_b45"()',
 'DROP FUNCTION public."referral_guard_ea729"()',
 'DROP FUNCTION public."digital_guard_d824"()',
 'DROP FUNCTION public."coupon_guard_d824"()',
 'DROP FUNCTION public."keep_booking_d824"()',
 'DROP FUNCTION public."support_ticket_clock_40"()',
 'DROP FUNCTION public."sync_ticket_update"()']

def upgrade():
    conn = op.get_bind()
    conn.exec_driver_sql("SET LOCAL search_path TO pg_catalog, public")
    for sql in FUNCTIONS + TRIGGERS:
        conn.exec_driver_sql(sql)

def downgrade():
    conn = op.get_bind()
    for sql in DROP_STATEMENTS:
        conn.exec_driver_sql(sql)
