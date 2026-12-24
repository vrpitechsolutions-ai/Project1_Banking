from alembic import op
import sqlalchemy as sa

revision = "b62f18c04da7"
down_revision = "e59b41d780ac"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "digital_coupons",
        sa.Column(
            "coupon_id", sa.BigInteger(), sa.Identity(always=True), nullable=False
        ),
        sa.Column("code", sa.String(length=40), nullable=False),
        sa.Column(
            "discount_inr",
            sa.Numeric(precision=18, scale=2),
            server_default="0",
            nullable=False,
        ),
        sa.Column(
            "minimum_inr",
            sa.Numeric(precision=18, scale=2),
            server_default="0",
            nullable=False,
        ),
        sa.Column("starts_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("ends_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column(
            "is_active", sa.Boolean(), server_default=sa.text("true"), nullable=False
        ),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.CheckConstraint(
            "discount_inr > 0 AND minimum_inr >= 0 AND ends_at > starts_at"
        ),
        sa.PrimaryKeyConstraint("coupon_id"),
        sa.UniqueConstraint("code"),
    )
    op.create_table(
        "digital_providers",
        sa.Column(
            "provider_id", sa.BigInteger(), sa.Identity(always=True), nullable=False
        ),
        sa.Column("code", sa.String(length=40), nullable=False),
        sa.Column("provider_name", sa.String(length=120), nullable=False),
        sa.Column("logo_url", sa.String(length=1024), nullable=True),
        sa.Column(
            "is_active", sa.Boolean(), server_default=sa.text("true"), nullable=False
        ),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.PrimaryKeyConstraint("provider_id"),
        sa.UniqueConstraint("code"),
    )
    op.create_table(
        "digital_plans",
        sa.Column("plan_id", sa.BigInteger(), sa.Identity(always=True), nullable=False),
        sa.Column("provider_id", sa.BigInteger(), nullable=False),
        sa.Column("plan_code", sa.String(length=80), nullable=False),
        sa.Column("title", sa.String(length=200), nullable=False),
        sa.Column("kind", sa.String(length=24), nullable=False),
        sa.Column("telecom_circle", sa.String(length=100), nullable=True),
        sa.Column("pack_group", sa.String(length=80), nullable=True),
        sa.Column("validity_days", sa.Integer(), nullable=True),
        sa.Column("benefits", sa.JSON(), nullable=True),
        sa.Column(
            "price_inr",
            sa.Numeric(precision=18, scale=2),
            server_default="0",
            nullable=False,
        ),
        sa.Column(
            "is_active", sa.Boolean(), server_default=sa.text("true"), nullable=False
        ),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.CheckConstraint(
            "kind IN ('PREPAID','POSTPAID','DTH','OTT','PROFESSIONAL','FLIGHT','CREDIT_CARD','BILL')"
        ),
        sa.CheckConstraint(
            "price_inr >= 0 AND (validity_days IS NULL OR validity_days > 0)"
        ),
        sa.ForeignKeyConstraint(
            ["provider_id"],
            ["digital_providers.provider_id"],
        ),
        sa.PrimaryKeyConstraint("plan_id"),
        sa.UniqueConstraint("plan_id", "kind"),
        sa.UniqueConstraint("provider_id", "plan_code"),
    )
    op.create_index(
        op.f("ix_digital_plans_provider_id"),
        "digital_plans",
        ["provider_id"],
        unique=False,
    )
    op.create_table(
        "flight_schedules",
        sa.Column(
            "schedule_id", sa.BigInteger(), sa.Identity(always=True), nullable=False
        ),
        sa.Column("plan_id", sa.BigInteger(), nullable=False),
        sa.Column(
            "kind", sa.String(length=24), server_default="FLIGHT", nullable=False
        ),
        sa.Column("flight_number", sa.String(length=16), nullable=False),
        sa.Column("origin", sa.String(length=3), nullable=False),
        sa.Column("destination", sa.String(length=3), nullable=False),
        sa.Column("departs_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("arrives_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.CheckConstraint(
            "kind='FLIGHT' AND origin <> destination AND arrives_at > departs_at"
        ),
        sa.ForeignKeyConstraint(
            ["plan_id", "kind"],
            ["digital_plans.plan_id", "digital_plans.kind"],
        ),
        sa.PrimaryKeyConstraint("schedule_id"),
        sa.UniqueConstraint("plan_id", "flight_number", "departs_at"),
        sa.UniqueConstraint("schedule_id", "plan_id"),
    )
    op.create_index(
        op.f("ix_flight_schedules_plan_id"),
        "flight_schedules",
        ["plan_id"],
        unique=False,
    )
    op.create_table(
        "digital_orders",
        sa.Column(
            "order_id", sa.BigInteger(), sa.Identity(always=True), nullable=False
        ),
        sa.Column("request_key", sa.String(length=100), nullable=False),
        sa.Column("user_id", sa.BigInteger(), nullable=False),
        sa.Column("plan_id", sa.BigInteger(), nullable=False),
        sa.Column("kind", sa.String(length=24), nullable=False),
        sa.Column("schedule_id", sa.BigInteger(), nullable=True),
        sa.Column("coupon_id", sa.BigInteger(), nullable=True),
        sa.Column("subscriber_mask", sa.String(length=60), nullable=True),
        sa.Column("provider_reference", sa.String(length=150), nullable=True),
        sa.Column("base_inr", sa.Numeric(precision=18, scale=2), nullable=False),
        sa.Column(
            "fee_inr",
            sa.Numeric(precision=18, scale=2),
            server_default="0",
            nullable=False,
        ),
        sa.Column(
            "discount_inr",
            sa.Numeric(precision=18, scale=2),
            server_default="0",
            nullable=False,
        ),
        sa.Column(
            "gst_included_inr",
            sa.Numeric(precision=18, scale=2),
            server_default="0",
            nullable=False,
        ),
        sa.Column(
            "net_inr",
            sa.Numeric(precision=18, scale=2),
            sa.Computed("base_inr + fee_inr - discount_inr", persisted=True),
            nullable=False,
        ),
        sa.Column("checkout_method", sa.String(length=20), nullable=False),
        sa.Column(
            "status", sa.String(length=20), server_default="PENDING", nullable=False
        ),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.CheckConstraint("(kind='FLIGHT') = (schedule_id IS NOT NULL)"),
        sa.CheckConstraint("checkout_method IN ('WALLET','UPI','RUPAY')"),
        sa.CheckConstraint(
            "status IN ('PENDING','PROCESSING','COMPLETED','FAILED','CANCELLED','REFUNDED')"
        ),
        sa.CheckConstraint(
            "base_inr >= 0 AND fee_inr >= 0 AND discount_inr BETWEEN 0 AND base_inr AND gst_included_inr BETWEEN 0 AND base_inr + fee_inr - discount_inr AND (discount_inr=0 OR coupon_id IS NOT NULL)"
        ),
        sa.ForeignKeyConstraint(
            ["coupon_id"],
            ["digital_coupons.coupon_id"],
        ),
        sa.ForeignKeyConstraint(
            ["plan_id", "kind"],
            ["digital_plans.plan_id", "digital_plans.kind"],
        ),
        sa.ForeignKeyConstraint(
            ["schedule_id", "plan_id"],
            ["flight_schedules.schedule_id", "flight_schedules.plan_id"],
        ),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["users.user_id"],
        ),
        sa.PrimaryKeyConstraint("order_id"),
        sa.UniqueConstraint("order_id", "kind"),
        sa.UniqueConstraint("request_key"),
    )
    op.create_index(
        op.f("ix_digital_orders_plan_id"), "digital_orders", ["plan_id"], unique=False
    )
    op.create_index(
        op.f("ix_digital_orders_user_id"), "digital_orders", ["user_id"], unique=False
    )
    op.create_table(
        "digital_invoices",
        sa.Column(
            "invoice_id", sa.BigInteger(), sa.Identity(always=True), nullable=False
        ),
        sa.Column("order_id", sa.BigInteger(), nullable=False),
        sa.Column("invoice_number", sa.String(length=80), nullable=False),
        sa.Column("document_key", sa.String(length=500), nullable=False),
        sa.Column("emailed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.ForeignKeyConstraint(
            ["order_id"],
            ["digital_orders.order_id"],
        ),
        sa.PrimaryKeyConstraint("invoice_id"),
        sa.UniqueConstraint("invoice_number"),
        sa.UniqueConstraint("order_id"),
    )
    op.create_table(
        "digital_subscriptions",
        sa.Column(
            "subscription_id", sa.BigInteger(), sa.Identity(always=True), nullable=False
        ),
        sa.Column("order_id", sa.BigInteger(), nullable=False),
        sa.Column("kind", sa.String(length=24), nullable=False),
        sa.Column("starts_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("ends_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column(
            "auto_renew", sa.Boolean(), server_default=sa.text("false"), nullable=False
        ),
        sa.Column("cancelled_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.CheckConstraint(
            "ends_at > starts_at AND kind IN ('OTT','DTH','PROFESSIONAL','POSTPAID','PREPAID')"
        ),
        sa.ForeignKeyConstraint(
            ["order_id", "kind"],
            ["digital_orders.order_id", "digital_orders.kind"],
        ),
        sa.PrimaryKeyConstraint("subscription_id"),
        sa.UniqueConstraint("order_id"),
    )
    op.create_table(
        "flight_bookings",
        sa.Column(
            "booking_id", sa.BigInteger(), sa.Identity(always=True), nullable=False
        ),
        sa.Column("order_id", sa.BigInteger(), nullable=False),
        sa.Column(
            "kind", sa.String(length=24), server_default="FLIGHT", nullable=False
        ),
        sa.Column("booking_reference", sa.String(length=100), nullable=False),
        sa.Column("passenger_count", sa.Integer(), nullable=False),
        sa.Column("status", sa.String(length=20), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.CheckConstraint(
            "kind='FLIGHT' AND passenger_count > 0 AND status IN ('HELD','CONFIRMED','CANCELLED')"
        ),
        sa.ForeignKeyConstraint(
            ["order_id", "kind"],
            ["digital_orders.order_id", "digital_orders.kind"],
        ),
        sa.PrimaryKeyConstraint("booking_id"),
        sa.UniqueConstraint("booking_reference"),
        sa.UniqueConstraint("order_id"),
    )


def downgrade():
    op.drop_table("flight_bookings")
    op.drop_table("digital_subscriptions")
    op.drop_table("digital_invoices")
    op.drop_index(op.f("ix_digital_orders_user_id"), table_name="digital_orders")
    op.drop_index(op.f("ix_digital_orders_plan_id"), table_name="digital_orders")
    op.drop_table("digital_orders")
    op.drop_index(op.f("ix_flight_schedules_plan_id"), table_name="flight_schedules")
    op.drop_table("flight_schedules")
    op.drop_index(op.f("ix_digital_plans_provider_id"), table_name="digital_plans")
    op.drop_table("digital_plans")
    op.drop_table("digital_providers")
    op.drop_table("digital_coupons")
