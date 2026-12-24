
from alembic import op
import sqlalchemy as sa

revision = "d824ac19f602"
down_revision = "b45a902dc713"
branch_labels = None
depends_on = None

# Only populate these from verified existing data, before first upgrade.
# provider_id: category, e.g. {1:"MOBILE_RECHARGE"}
PROVIDERS = {}
# schedule_id: (remaining seats after holds and bookings, flight status)
SCHEDULES = {}
# coupon_id: (eligible category or ALL, per-user limit, total limit)
COUPONS = {}
# booking_id: class, e.g. {1:"ECONOMY"}
CLASSES = {}
# subscription_id: confirmed next renewal ISO timestamp with timezone
RENEWALS = {}
TABLES = {
    "digital_coupons": "digital_service_coupons",
    "digital_invoices": "digital_service_invoices",
    "digital_orders": "digital_service_orders",
    "digital_plans": "digital_service_plans",
    "digital_providers": "digital_service_providers",
    "digital_subscriptions": "digital_service_subscriptions",
}
COLUMNS = {
    "digital_service_coupons": {
        "code": "coupon_code",
        "discount_inr": "discount_amount",
        "ends_at": "coupon_valid_until",
        "minimum_inr": "minimum_order_amount",
        "starts_at": "coupon_valid_from",
    },
    "digital_service_orders": {
        "base_inr": "original_amount",
        "checkout_method": "payment_method",
        "discount_inr": "discount_amount",
        "fee_inr": "convenience_fee",
        "gst_included_inr": "included_gst_amount",
        "kind": "service_type",
        "net_inr": "total_payable_amount",
        "provider_reference": "provider_transaction_number",
        "request_key": "order_request_number",
        "schedule_id": "flight_schedule_id",
        "status": "order_status",
        "subscriber_mask": "masked_subscriber_number",
    },
    "digital_service_plans": {
        "benefits": "plan_benefits",
        "kind": "plan_type",
        "price_inr": "plan_price",
        "title": "plan_name",
    },
    "digital_service_providers": {"code": "provider_code"},
    "digital_service_subscriptions": {
        "auto_renew": "auto_renewal_enabled",
        "cancelled_at": "subscription_cancelled_at",
        "ends_at": "subscription_expiry_date",
        "starts_at": "subscription_start_date",
    },
    "flight_bookings": {
        "booking_id": "flight_booking_id",
        "booking_reference": "booking_reference_number",
        "passenger_count": "total_passengers",
        "status": "booking_status",
    },
    "flight_schedules": {
        "arrives_at": "arrival_date_time",
        "departs_at": "departure_date_time",
        "destination": "arrival_airport_code",
        "origin": "departure_airport_code",
        "schedule_id": "flight_schedule_id",
    },
}
CHECKS = {
    "digital_service_coupons": (
        "ck_d81_limits",
        "coupon_usage_limit_per_user>0 AND "
        "total_coupon_usage_limit>=coupon_usage_limit_per_user",
    ),
    "digital_service_subscriptions": (
        "ck_d81_subscription",
        "subscription_expiry_date>subscription_start_date "
        "AND subscription_status IN "
        "('ACTIVE','EXPIRED','CANCELLED') AND "
        "((subscription_status='CANCELLED')=(subscription_cancelled_at "
        "IS NOT NULL)) AND "
        "(auto_renewal_enabled=(next_renewal_date "
        "IS NOT NULL)) AND (NOT "
        "auto_renewal_enabled OR "
        "(subscription_status='ACTIVE' AND "
        "next_renewal_date>=subscription_start_date "
        "AND "
        "next_renewal_date<=subscription_expiry_date))",
    ),
    "flight_bookings": (
        "ck_d81_booking",
        "total_passengers>0 AND booking_status IN "
        "('HELD','CONFIRMED','CANCELLED') AND travel_class IN "
        "('ECONOMY','PREMIUM_ECONOMY','BUSINESS','FIRST_CLASS')",
    ),
    "flight_schedules": (
        "ck_d81_schedule",
        "departure_airport_code <> arrival_airport_code AND "
        "arrival_date_time>departure_date_time AND "
        "available_seats>=0 AND flight_status IN "
        "('SCHEDULED','DELAYED','CANCELLED','DEPARTED','ARRIVED')",
    ),
}


def upgrade():
    sql = op.execute
    sql("SET LOCAL lock_timeout='10s'")
    sql("SET LOCAL search_path TO public,pg_catalog")
    sql(
        "LOCK TABLE digital_providers,digital_plans,flight_schedules,digital_coupons,digital_orders,digital_subscriptions,flight_bookings,digital_invoices IN ACCESS EXCLUSIVE MODE"
    )
    db = op.get_bind()
    if op.get_context().as_sql:
        raise RuntimeError(
            "This migration reads existing IDs. Run online without --sql."
        )
    missing = []
    for label, values, query in [
        ("PROVIDERS", PROVIDERS, "SELECT provider_id FROM digital_providers"),
        ("SCHEDULES", SCHEDULES, "SELECT schedule_id FROM flight_schedules"),
        ("COUPONS", COUPONS, "SELECT coupon_id FROM digital_coupons"),
        ("CLASSES", CLASSES, "SELECT booking_id FROM flight_bookings"),
        (
            "RENEWALS",
            RENEWALS,
            "SELECT subscription_id FROM digital_subscriptions WHERE auto_renew AND cancelled_at IS NULL AND ends_at>now()",
        ),
    ]:
        ids = set(db.scalars(sa.text(query)))
        if ids - set(values):
            missing.append(f"{label} missing IDs {sorted(ids-set(values))[:25]}")
    if missing:
        raise RuntimeError(
            "Supply verified data before migrating. " + ", ".join(missing)
        )
    sql("CREATE SCHEMA digital_archive_d824ac19f602")
    sql("REVOKE ALL ON SCHEMA digital_archive_d824ac19f602 FROM PUBLIC")
    sql(
        "CREATE TABLE digital_archive_d824ac19f602.providers AS SELECT provider_id,logo_url FROM digital_providers WHERE logo_url IS NOT NULL"
    )
    sql(
        "CREATE TABLE digital_archive_d824ac19f602.plans AS SELECT plan_id,provider_id,plan_code,telecom_circle,pack_group FROM digital_plans"
    )
    sql(
        "CREATE TABLE digital_archive_d824ac19f602.renewals AS SELECT subscription_id,auto_renew FROM digital_subscriptions"
    )
    for old, new in TABLES.items():
        op.rename_table(old, new)
    for table, changes in COLUMNS.items():
        for old, new in changes.items():
            op.alter_column(table, old, new_column_name=new)
        sql(f"ALTER TABLE {table} ADD COLUMN updated_at timestamptz")
        sql(f"UPDATE {table} SET updated_at=created_at")
        sql(
            f"ALTER TABLE {table} ALTER COLUMN updated_at SET DEFAULT now(),ALTER COLUMN updated_at SET NOT NULL"
        )
    for name in ("plans_provider_id", "orders_plan_id", "orders_user_id"):
        sql(f"ALTER INDEX ix_digital_{name} RENAME TO ix_digital_service_{name}")
    sql("CREATE INDEX ix_d81_coupon_user ON digital_service_orders(coupon_id,user_id)")
    sql(
        "ALTER TABLE digital_service_providers DROP COLUMN logo_url, ADD COLUMN service_category varchar(40)"
    )
    sql(
        "ALTER TABLE digital_service_plans DROP COLUMN plan_code,DROP COLUMN telecom_circle,DROP COLUMN pack_group"
    )
    sql(
        "ALTER TABLE flight_schedules DROP COLUMN kind, ADD FOREIGN KEY(plan_id) REFERENCES digital_service_plans(plan_id),ADD COLUMN available_seats integer,ADD COLUMN flight_status varchar(20) DEFAULT 'SCHEDULED'"
    )
    sql(
        "ALTER TABLE digital_service_coupons ADD COLUMN eligible_service_category varchar(40),ADD COLUMN coupon_usage_limit_per_user integer,ADD COLUMN total_coupon_usage_limit integer"
    )
    sql(
        "ALTER TABLE flight_bookings DROP COLUMN kind,ADD FOREIGN KEY(order_id) REFERENCES digital_service_orders(order_id),ADD COLUMN travel_class varchar(24)"
    )
    sql(
        "ALTER TABLE digital_service_subscriptions DROP COLUMN kind,ADD FOREIGN KEY(order_id) REFERENCES digital_service_orders(order_id), ADD COLUMN next_renewal_date timestamptz, ADD COLUMN subscription_status varchar(16)"
    )
    sql(
        """UPDATE digital_service_subscriptions SET subscription_status=CASE WHEN subscription_cancelled_at IS NOT NULL THEN 'CANCELLED' WHEN subscription_expiry_date<=now() THEN 'EXPIRED' ELSE 'ACTIVE' END,
    auto_renewal_enabled=auto_renewal_enabled AND subscription_cancelled_at IS NULL AND subscription_expiry_date>now()"""
    )
    for key, val in PROVIDERS.items():
        db.execute(
            sa.text(
                "UPDATE digital_service_providers SET service_category=:v WHERE provider_id=:id"
            ),
            dict(v=val, id=key),
        )
    for key, (seats, state) in SCHEDULES.items():
        db.execute(
            sa.text(
                "UPDATE flight_schedules SET available_seats=:v,flight_status=:s WHERE flight_schedule_id=:id"
            ),
            dict(v=seats, s=state, id=key),
        )
    for key, (cat, per, total) in COUPONS.items():
        db.execute(
            sa.text(
                "UPDATE digital_service_coupons SET eligible_service_category=:c,coupon_usage_limit_per_user=:p,total_coupon_usage_limit=:t WHERE coupon_id=:id"
            ),
            dict(c=cat, p=per, t=total, id=key),
        )
    for key, val in CLASSES.items():
        db.execute(
            sa.text(
                "UPDATE flight_bookings SET travel_class=:v WHERE flight_booking_id=:id"
            ),
            dict(v=val, id=key),
        )
    for key, val in RENEWALS.items():
        db.execute(
            sa.text(
                "UPDATE digital_service_subscriptions SET next_renewal_date=CAST(:v AS timestamptz) WHERE subscription_id=:id AND auto_renewal_enabled"
            ),
            dict(v=val, id=key),
        )
    for table, names in [
        ("digital_service_providers", "service_category"),
        ("flight_schedules", "available_seats flight_status"),
        (
            "digital_service_coupons",
            "eligible_service_category coupon_usage_limit_per_user total_coupon_usage_limit",
        ),
        ("flight_bookings", "travel_class"),
        ("digital_service_subscriptions", "subscription_status"),
    ]:
        for column in names.split():
            op.alter_column(table, column, nullable=False)
    for table, (name, condition) in CHECKS.items():
        op.create_check_constraint(name, table, condition)
    sql(
        """CREATE FUNCTION public.digital_guard_d824() RETURNS trigger LANGUAGE plpgsql SET search_path=pg_catalog,public AS $$
    DECLARE target bigint; typ text;
    BEGIN
      IF TG_OP='UPDATE' THEN NEW.updated_at=clock_timestamp(); END IF;
      IF TG_TABLE_NAME='digital_service_plans' THEN
        IF TG_OP='UPDATE' AND NEW.plan_type<>OLD.plan_type THEN RAISE EXCEPTION 'Create a new plan to change type'; END IF;
      ELSIF TG_TABLE_NAME='flight_schedules' THEN
        PERFORM 1 FROM digital_service_plans WHERE plan_id=NEW.plan_id AND plan_type='FLIGHT' FOR SHARE;
        IF NOT FOUND THEN RAISE EXCEPTION 'Flight plan required'; END IF;
      ELSIF TG_TABLE_NAME='digital_service_orders' THEN
        IF TG_OP='UPDATE' AND (NEW.user_id,NEW.plan_id,NEW.service_type,NEW.flight_schedule_id,NEW.coupon_id,NEW.order_request_number)
           IS DISTINCT FROM (OLD.user_id,OLD.plan_id,OLD.service_type,OLD.flight_schedule_id,OLD.coupon_id,OLD.order_request_number)
          THEN RAISE EXCEPTION 'Order identity cannot change'; END IF;
      ELSIF TG_TABLE_NAME='digital_service_subscriptions' THEN
        SELECT service_type INTO typ FROM digital_service_orders WHERE order_id=NEW.order_id FOR SHARE;
        IF typ IS NULL OR typ NOT IN ('PREPAID','POSTPAID','OTT','DTH','PROFESSIONAL') THEN RAISE EXCEPTION 'Subscription order required'; END IF;
      ELSIF TG_TABLE_NAME='flight_bookings' THEN
        SELECT flight_schedule_id INTO target FROM digital_service_orders WHERE order_id=NEW.order_id AND service_type='FLIGHT' FOR SHARE;
        IF target IS NULL THEN RAISE EXCEPTION 'Flight order required'; END IF;
        IF TG_OP='INSERT' AND NEW.booking_status<>'CANCELLED' THEN
          UPDATE flight_schedules SET available_seats=available_seats-NEW.total_passengers
          WHERE flight_schedule_id=target AND flight_status IN ('SCHEDULED','DELAYED') AND available_seats>=NEW.total_passengers;
          IF NOT FOUND THEN RAISE EXCEPTION 'Flight unavailable or insufficient seats'; END IF;
        ELSIF TG_OP='UPDATE' THEN
          IF NEW.order_id<>OLD.order_id OR NEW.total_passengers<>OLD.total_passengers OR
            (OLD.booking_status='CANCELLED' AND NEW.booking_status<>'CANCELLED') THEN RAISE EXCEPTION 'Invalid booking change'; END IF;
          IF OLD.booking_status<>'CANCELLED' AND NEW.booking_status='CANCELLED' THEN
            UPDATE flight_schedules SET available_seats=available_seats+OLD.total_passengers WHERE flight_schedule_id=target;
          END IF;
        END IF;
      END IF;
      RETURN NEW;
    END $$"""
    )
    for table in COLUMNS:
        event = "UPDATE" if table == "flight_bookings" else "INSERT OR UPDATE"
        sql(
            f"CREATE TRIGGER digital_guard BEFORE {event} ON {table} FOR EACH ROW EXECUTE FUNCTION public.digital_guard_d824()"
        )
    # AFTER INSERT ensures ON CONFLICT DO NOTHING cannot consume seats.
    sql(
        "CREATE TRIGGER digital_reserve AFTER INSERT ON flight_bookings FOR EACH ROW EXECUTE FUNCTION public.digital_guard_d824()"
    )
    sql(
        """CREATE FUNCTION public.coupon_guard_d824() RETURNS trigger LANGUAGE plpgsql SET search_path=pg_catalog,public AS $$
    DECLARE c record; category text; all_count bigint; user_count bigint;
    BEGIN
      IF NEW.coupon_id IS NULL OR NEW.order_status IN ('FAILED','CANCELLED') THEN RETURN NEW; END IF;
      IF TG_OP='UPDATE' AND OLD.order_status NOT IN ('FAILED','CANCELLED') THEN
        IF (NEW.discount_amount,NEW.original_amount) IS DISTINCT FROM (OLD.discount_amount,OLD.original_amount) THEN RAISE EXCEPTION 'Coupon order amount cannot change'; END IF;
        RETURN NEW;
      END IF;
      SELECT * INTO STRICT c FROM digital_service_coupons WHERE coupon_id=NEW.coupon_id FOR NO KEY UPDATE;
      SELECT d.service_category INTO category FROM digital_service_plans p JOIN digital_service_providers d USING(provider_id) WHERE p.plan_id=NEW.plan_id;
      IF NOT c.is_active OR clock_timestamp()<c.coupon_valid_from OR clock_timestamp()>=c.coupon_valid_until OR
          (c.eligible_service_category<>'ALL' AND c.eligible_service_category IS DISTINCT FROM category) OR
          NEW.original_amount<c.minimum_order_amount OR NEW.discount_amount<>c.discount_amount THEN
         RAISE EXCEPTION 'Coupon not applicable'; END IF;
      SELECT count(*),count(*) FILTER(WHERE user_id=NEW.user_id) INTO all_count,user_count FROM digital_service_orders
          WHERE coupon_id=NEW.coupon_id AND order_status NOT IN ('FAILED','CANCELLED');
      IF all_count>c.total_coupon_usage_limit OR user_count>c.coupon_usage_limit_per_user THEN RAISE EXCEPTION 'Coupon limit exceeded'; END IF;
      RETURN NEW;
    END $$"""
    )
    sql(
        "CREATE TRIGGER digital_coupon_usage AFTER INSERT OR UPDATE ON digital_service_orders FOR EACH ROW EXECUTE FUNCTION public.coupon_guard_d824()"
    )
    sql(
        """CREATE FUNCTION public.keep_booking_d824() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN RAISE EXCEPTION 'Cancel a booking instead of deleting it'; END $$"""
    )
    sql(
        "CREATE TRIGGER digital_booking_history BEFORE DELETE ON flight_bookings FOR EACH ROW EXECUTE FUNCTION public.keep_booking_d824()"
    )


def downgrade():
    raise RuntimeError(
        "Restore the pre-migration backup separately and reconcile subsequent writes. Legacy plans require plan codes and cannot store the new booking and coupon data."
    )
