import sqlalchemy as sa
from app.db.session import Base


def pk():
    return sa.Column(sa.BigInteger, sa.Identity(always=True), primary_key=True)


def ref(target, unique=False):
    return sa.Column(
        sa.BigInteger,
        sa.ForeignKey(target),
        nullable=False,
        unique=unique,
        index=not unique,
    )


def label(n=120):
    return sa.Column(sa.String(n), nullable=False)


def money():
    return sa.Column(sa.Numeric(18, 2), nullable=False, server_default="0")


def time():
    return sa.Column(sa.DateTime(timezone=True), nullable=False)


def active():
    return sa.Column(sa.Boolean, nullable=False, server_default=sa.true())


class Record:
    created_at = sa.Column(
        sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()
    )


class Tracked(Record):
    updated_at = sa.Column(
        sa.DateTime(timezone=True),
        nullable=False,
        server_default=sa.func.now(),
        server_onupdate=sa.FetchedValue(),
    )


class DigitalProvider(Tracked, Base):
    __tablename__ = "digital_service_providers"
    provider_id = pk()
    provider_code = sa.Column(sa.String(40), unique=True, nullable=False)
    provider_name = label()
    service_category = label(40)
    is_active = active()


class DigitalPlan(Tracked, Base):
    __tablename__ = "digital_service_plans"
    plan_id = pk()
    provider_id = ref("digital_service_providers.provider_id")
    plan_name = label(200)
    plan_type = label(24)
    validity_days = sa.Column(sa.Integer)
    plan_benefits = sa.Column(sa.JSON)
    plan_price = money()
    is_active = active()
    __table_args__ = (
        sa.UniqueConstraint("plan_id", "plan_type"),
        sa.CheckConstraint(
            "plan_type IN ('PREPAID','POSTPAID','DTH','OTT','PROFESSIONAL','FLIGHT','CREDIT_CARD','BILL')"
        ),
        sa.CheckConstraint(
            "plan_price >= 0 AND (validity_days IS NULL OR validity_days > 0)"
        ),
    )


class FlightSchedule(Tracked, Base):
    __tablename__ = "flight_schedules"
    flight_schedule_id = pk()
    plan_id = ref("digital_service_plans.plan_id")
    available_seats = sa.Column(sa.Integer, nullable=False)
    flight_status = sa.Column(sa.String(20), nullable=False, server_default="SCHEDULED")
    flight_number = label(16)
    departure_airport_code = label(3)
    arrival_airport_code = label(3)
    departure_date_time = time()
    arrival_date_time = time()
    __table_args__ = (
        sa.UniqueConstraint("flight_schedule_id", "plan_id"),
        sa.UniqueConstraint("plan_id", "flight_number", "departure_date_time"),
        sa.CheckConstraint(
            "departure_airport_code <> arrival_airport_code AND arrival_date_time>departure_date_time AND available_seats>=0 AND flight_status IN ('SCHEDULED','DELAYED','CANCELLED','DEPARTED','ARRIVED')",
            name="ck_d81_schedule",
        ),
    )


class DigitalCoupon(Tracked, Base):
    __tablename__ = "digital_service_coupons"
    coupon_id = pk()
    coupon_code = sa.Column(sa.String(40), nullable=False, unique=True)
    discount_amount = money()
    minimum_order_amount = money()
    coupon_valid_from = time()
    coupon_valid_until = time()
    is_active = active()
    eligible_service_category = label(40)
    coupon_usage_limit_per_user = sa.Column(sa.Integer, nullable=False)
    total_coupon_usage_limit = sa.Column(sa.Integer, nullable=False)
    __table_args__ = (
        sa.CheckConstraint(
            "coupon_usage_limit_per_user>0 AND total_coupon_usage_limit>=coupon_usage_limit_per_user",
            name="ck_d81_limits",
        ),
        sa.CheckConstraint(
            "discount_amount > 0 AND minimum_order_amount >= 0 AND coupon_valid_until > coupon_valid_from"
        ),
    )


class DigitalOrder(Tracked, Base):
    __tablename__ = "digital_service_orders"
    order_id = pk()
    order_request_number = sa.Column(sa.String(100), unique=True, nullable=False)
    user_id = ref("users.user_id")
    plan_id = sa.Column(sa.BigInteger, nullable=False, index=True)
    service_type = label(24)
    flight_schedule_id = sa.Column(sa.BigInteger)
    coupon_id = sa.Column(
        sa.BigInteger, sa.ForeignKey("digital_service_coupons.coupon_id")
    )
    masked_subscriber_number = sa.Column(sa.String(60))
    provider_transaction_number = sa.Column(sa.String(150))
    original_amount = sa.Column(sa.Numeric(18, 2), nullable=False)
    convenience_fee = money()
    discount_amount = money()
    included_gst_amount = money()
    total_payable_amount = sa.Column(
        sa.Numeric(18, 2),
        sa.Computed(
            "original_amount + convenience_fee - discount_amount", persisted=True
        ),
        nullable=False,
    )
    payment_method = label(20)
    order_status = sa.Column(sa.String(20), nullable=False, server_default="PENDING")
    __table_args__ = (
        sa.Index("ix_d81_coupon_user", "coupon_id", "user_id"),
        sa.ForeignKeyConstraint(
            ["plan_id", "service_type"],
            ["digital_service_plans.plan_id", "digital_service_plans.plan_type"],
        ),
        sa.ForeignKeyConstraint(
            ["flight_schedule_id", "plan_id"],
            ["flight_schedules.flight_schedule_id", "flight_schedules.plan_id"],
        ),
        sa.UniqueConstraint("order_id", "service_type"),
        sa.CheckConstraint(
            "(service_type='FLIGHT') = (flight_schedule_id IS NOT NULL)"
        ),
        sa.CheckConstraint(
            "order_status IN ('PENDING','PROCESSING','COMPLETED','FAILED','CANCELLED','REFUNDED')"
        ),
        sa.CheckConstraint("payment_method IN ('WALLET','UPI','RUPAY')"),
        sa.CheckConstraint(
            "original_amount >= 0 AND convenience_fee >= 0 AND discount_amount BETWEEN 0 AND original_amount AND included_gst_amount BETWEEN 0 AND original_amount + convenience_fee - discount_amount AND (discount_amount=0 OR coupon_id IS NOT NULL)"
        ),
    )


class DigitalSubscription(Tracked, Base):
    __tablename__ = "digital_service_subscriptions"
    subscription_id = pk()
    order_id = ref("digital_service_orders.order_id", True)
    subscription_start_date = time()
    subscription_expiry_date = time()
    auto_renewal_enabled = sa.Column(
        sa.Boolean, nullable=False, server_default=sa.false()
    )
    subscription_cancelled_at = sa.Column(sa.DateTime(timezone=True))
    next_renewal_date = sa.Column(sa.DateTime(timezone=True))
    subscription_status = label(16)
    __table_args__ = (
        sa.CheckConstraint(
            "subscription_expiry_date>subscription_start_date AND subscription_status IN ('ACTIVE','EXPIRED','CANCELLED') AND ((subscription_status='CANCELLED')=(subscription_cancelled_at IS NOT NULL)) AND (auto_renewal_enabled=(next_renewal_date IS NOT NULL)) AND (NOT auto_renewal_enabled OR (subscription_status='ACTIVE' AND next_renewal_date>=subscription_start_date AND next_renewal_date<=subscription_expiry_date))",
            name="ck_d81_subscription",
        ),
    )


class FlightBooking(Tracked, Base):
    __tablename__ = "flight_bookings"
    flight_booking_id = pk()
    order_id = ref("digital_service_orders.order_id", True)
    booking_reference_number = sa.Column(sa.String(100), unique=True, nullable=False)
    total_passengers = sa.Column(sa.Integer, nullable=False)
    booking_status = label(20)
    travel_class = label(24)
    __table_args__ = (
        sa.CheckConstraint(
            "total_passengers>0 AND booking_status IN ('HELD','CONFIRMED','CANCELLED') AND travel_class IN ('ECONOMY','PREMIUM_ECONOMY','BUSINESS','FIRST_CLASS')",
            name="ck_d81_booking",
        ),
    )


class DigitalInvoice(Record, Base):
    __tablename__ = "digital_service_invoices"
    invoice_id = pk()
    order_id = ref("digital_service_orders.order_id", True)
    invoice_number = sa.Column(sa.String(80), nullable=False, unique=True)
    invoice_file_path = label(500)
    emailed_at = sa.Column(sa.DateTime(timezone=True))
