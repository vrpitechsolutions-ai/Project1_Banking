"""Dashboard data for the INR storefront. Financial values are display snapshots."""

import sqlalchemy as sa
from sqlalchemy.orm import synonym
from app.db.session import Base


def primary_key_column():
    return sa.Column(sa.BigInteger, sa.Identity(always=True), primary_key=True)


def foreign_key_column(target, unique=False):
    return sa.Column(
        sa.BigInteger,
        sa.ForeignKey(target),
        nullable=False,
        unique=unique,
        index=not unique,
    )


def required_text(length=120):
    return sa.Column(sa.String(length), nullable=False)


def money_amount():
    return sa.Column(sa.Numeric(18, 2), nullable=False)


def required_timestamp():
    return sa.Column(sa.DateTime(timezone=True), nullable=False)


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


class WalletSnapshot(Record, Base):
    __tablename__ = "wallet_snapshots"
    wallet_id = primary_key_column()
    user_id = foreign_key_column("users.user_id", unique=True)
    available_balance = money_amount()
    last_credited_amount = sa.Column(sa.Numeric(18, 2), nullable=True)
    last_credit_app_name = sa.Column(sa.String(100), nullable=True)
    last_credit_sender_name = sa.Column(sa.String(120), nullable=True)
    last_credit_date_time = sa.Column(sa.DateTime(timezone=True), nullable=True)
    last_debited_amount = sa.Column(sa.Numeric(18, 2), nullable=True)
    last_debit_app_name = sa.Column(sa.String(100), nullable=True)
    last_debit_receiver_name = sa.Column(sa.String(120), nullable=True)
    last_debit_date_time = sa.Column(sa.DateTime(timezone=True), nullable=True)
    kyc_status = required_text(24)
    __table_args__ = (
        sa.CheckConstraint("available_balance >= 0"),
        sa.CheckConstraint(
            "(last_credited_amount IS NULL AND last_credit_date_time IS NULL AND last_credit_app_name IS NULL AND last_credit_sender_name IS NULL)\n OR (last_credited_amount IS NOT NULL AND last_credited_amount > 0 AND last_credited_amount <> 'NaN'::numeric AND last_credit_date_time IS NOT NULL\n AND (last_credit_app_name IS NULL OR btrim(last_credit_app_name) <> '') AND (last_credit_sender_name IS NULL OR btrim(last_credit_sender_name) <> ''))",
            name="ck_wallet_last_credited",
        ),
        sa.CheckConstraint(
            "(last_debited_amount IS NULL AND last_debit_date_time IS NULL AND last_debit_app_name IS NULL AND last_debit_receiver_name IS NULL)\n OR (last_debited_amount IS NOT NULL AND last_debited_amount > 0 AND last_debited_amount <> 'NaN'::numeric AND last_debit_date_time IS NOT NULL\n AND (last_debit_app_name IS NULL OR btrim(last_debit_app_name) <> '') AND (last_debit_receiver_name IS NULL OR btrim(last_debit_receiver_name) <> ''))",
            name="ck_wallet_last_debited",
        ),
    )
    available_inr = synonym("available_balance")
    available_balance_inr = synonym("available_balance")
    last_credited_from_name = synonym("last_credit_sender_name")
    last_credited_from_app = synonym("last_credit_app_name")
    last_credited_at = synonym("last_credit_date_time")
    last_debited_to_name = synonym("last_debit_receiver_name")
    last_debited_through_app = synonym("last_debit_app_name")
    last_debited_at = synonym("last_debit_date_time")


class AutopayMandate(Record, Base):
    __tablename__ = "autopay_mandates"
    mandate_id = primary_key_column()
    user_id = foreign_key_column("users.user_id")
    provider_mandate_reference = sa.Column(sa.String(150), nullable=False, unique=True)
    merchant_name = required_text()
    maximum_allowed_debit_amount = money_amount()
    next_payment_date_time = sa.Column(sa.DateTime(timezone=True))
    autopay_status = required_text(20)
    last_debited_amount = sa.Column(sa.Numeric(18, 2))
    last_debit_date_time = sa.Column(sa.DateTime(timezone=True))
    payment_frequency = sa.Column(sa.String(20))
    __table_args__ = (
        sa.CheckConstraint("maximum_allowed_debit_amount > 0"),
        sa.CheckConstraint(
            "(last_debited_amount IS NULL AND last_debit_date_time IS NULL) OR (last_debited_amount IS NOT NULL AND last_debited_amount > 0 AND last_debited_amount <> 'NaN'::numeric AND last_debit_date_time IS NOT NULL)",
            name="ck_autopay_last_payment",
        ),
        sa.CheckConstraint(
            "payment_frequency IS NULL OR payment_frequency IN ('DAILY','WEEKLY','MONTHLY','QUARTERLY','YEARLY')",
            name="ck_autopay_frequency",
        ),
        sa.CheckConstraint(
            "autopay_status IN ('PENDING','ACTIVE','PAUSED','CANCELLED','EXPIRED')"
        ),
    )
    provider_ref = synonym("provider_mandate_reference")
    merchant = synonym("merchant_name")
    limit_inr = synonym("maximum_allowed_debit_amount")
    debit_limit_inr = synonym("maximum_allowed_debit_amount")
    debit_limit = synonym("maximum_allowed_debit_amount")
    next_debit_at = synonym("next_payment_date_time")
    status = synonym("autopay_status")


class CreditOffer(Record, Base):
    __tablename__ = "credit_offers"
    credit_offer_id = primary_key_column()
    user_id = foreign_key_column("users.user_id")
    credit_offer_type = required_text(30)
    estimated_disbursement_minutes = sa.Column(sa.Integer)
    lender_name = required_text()
    offered_credit_amount = money_amount()
    annual_interest_rate_percent = sa.Column(sa.Numeric(7, 4), nullable=False)
    monthly_installment_amount = sa.Column(sa.Numeric(18, 2))
    repayment_duration_months = sa.Column(sa.Integer)
    interest_free_days = sa.Column(sa.Integer)
    offer_expiry_date_time = required_timestamp()
    __table_args__ = (
        sa.CheckConstraint("credit_offer_type IN ('CREDIT_LINE','PERSONAL_LOAN')"),
        sa.CheckConstraint(
            "offered_credit_amount > 0 AND annual_interest_rate_percent >= 0"
        ),
        sa.CheckConstraint(
            "monthly_installment_amount > 0 AND repayment_duration_months > 0 AND interest_free_days >= 0"
        ),
    )
    lender = synonym("lender_name")
    amount_inr = synonym("offered_credit_amount")
    credit_amount_inr = synonym("offered_credit_amount")
    annual_rate_pct = synonym("annual_interest_rate_percent")
    monthly_emi_inr = synonym("monthly_installment_amount")
    monthly_installment_inr = synonym("monthly_installment_amount")
    term_months = synonym("repayment_duration_months")
    offer_id = synonym("credit_offer_id")
    offer_type = synonym("credit_offer_type")
    credit_amount = synonym("offered_credit_amount")
    monthly_installment = synonym("monthly_installment_amount")
    repayment_term_months = synonym("repayment_duration_months")
    expires_at = synonym("offer_expiry_date_time")


class DepositOffer(Record, Base):
    __tablename__ = "fixed_deposit_offers"
    fixed_deposit_offer_id = primary_key_column()
    bank_name = required_text()
    deposit_duration_days = sa.Column(sa.Integer, nullable=False)
    standard_annual_interest_rate_percent = sa.Column(sa.Numeric(7, 4), nullable=False)
    senior_citizen_annual_interest_rate_percent = sa.Column(sa.Numeric(7, 4))
    offer_expiry_date_time = required_timestamp()
    __table_args__ = (
        sa.CheckConstraint(
            "deposit_duration_days > 0 AND standard_annual_interest_rate_percent >= 0 AND senior_citizen_annual_interest_rate_percent >= 0"
        ),
    )
    standard_rate_pct = synonym("standard_annual_interest_rate_percent")
    senior_rate_pct = synonym("senior_citizen_annual_interest_rate_percent")
    offer_id = synonym("fixed_deposit_offer_id")
    tenure_days = synonym("deposit_duration_days")
    valid_until = synonym("offer_expiry_date_time")


class GoldHolding(Record, Base):
    __tablename__ = "customer_gold_holdings"
    gold_holding_id = primary_key_column()
    user_id = foreign_key_column("users.user_id", unique=True)
    total_24k_gold_weight_grams = sa.Column(sa.Numeric(18, 6), nullable=False)
    __table_args__ = (sa.CheckConstraint("total_24k_gold_weight_grams >= 0"),)
    grams_24k = synonym("total_24k_gold_weight_grams")
    holding_id = synonym("gold_holding_id")
    gold_weight_24k_grams = synonym("total_24k_gold_weight_grams")


class GoldQuote(Record, Base):
    __tablename__ = "gold_price_history"
    gold_price_id = primary_key_column()
    price_date_time = sa.Column(sa.DateTime(timezone=True), unique=True, nullable=False)
    price_per_gram_24k_gold = money_amount()
    __table_args__ = (sa.CheckConstraint("price_per_gram_24k_gold > 0"),)
    inr_per_gram_24k = synonym("price_per_gram_24k_gold")
    price_per_gram_24k_inr = synonym("price_per_gram_24k_gold")
    quote_id = synonym("gold_price_id")
    price_per_gram_24k = synonym("price_per_gram_24k_gold")
    quoted_at = synonym("price_date_time")


class GoldSip(Record, Base):
    __tablename__ = "gold_investment_plans"
    gold_investment_plan_id = primary_key_column()
    user_id = foreign_key_column("users.user_id")
    investment_amount = money_amount()
    investment_frequency = required_text(10)
    investment_status = required_text(16)
    next_investment_date_time = sa.Column(sa.DateTime(timezone=True))
    __table_args__ = (
        sa.CheckConstraint(
            "investment_amount > 0 AND investment_frequency IN ('DAILY','MONTHLY')"
        ),
        sa.CheckConstraint("investment_status IN ('ACTIVE','PAUSED','CANCELLED')"),
    )
    amount_inr = synonym("investment_amount")
    investment_amount_inr = synonym("investment_amount")
    frequency = synonym("investment_frequency")
    next_run_at = synonym("next_investment_date_time")
    sip_id = synonym("gold_investment_plan_id")
    status = synonym("investment_status")
    next_investment_at = synonym("next_investment_date_time")


class Service(Record, Base):
    __tablename__ = "dashboard_services"
    service_id = primary_key_column()
    service_code = sa.Column(sa.String(40), nullable=False, unique=True)
    service_name = required_text()
    service_description = sa.Column(sa.String(180))
    service_icon_key = required_text(60)
    navigation_path = required_text(255)
    display_order = sa.Column(sa.Integer, nullable=False, server_default="0")
    is_active = sa.Column(sa.Boolean, nullable=False, server_default=sa.text("true"))
    code = synonym("service_code")
    route = synonym("navigation_path")
    sort_order = synonym("display_order")
    title = synonym("service_name")
    subtitle = synonym("service_description")
    icon_key = synonym("service_icon_key")


class Category(Record, Base):
    __tablename__ = "product_categories"
    product_category_id = primary_key_column()
    product_category_name = sa.Column(
        sa.String(100),
        nullable=False,
        unique=True
    )
    category_id = synonym("product_category_id")
    category_name = synonym("product_category_name")

class Product(Record, Base):
    __tablename__ = "products"
    product_id = primary_key_column()
    product_category_id = foreign_key_column("product_categories.product_category_id")
    category_id = synonym("product_category_id")
    product_stock_code = sa.Column(sa.String(80), nullable=False, unique=True)
    product_name = required_text(200)
    product_description = sa.Column(sa.Text)
    product_image_url = required_text(1024)
    maximum_retail_price = money_amount()
    selling_price = money_amount()
    available_stock_quantity = sa.Column(sa.Integer, nullable=False, server_default="0")
    average_rating = sa.Column(sa.Numeric(3, 2))
    total_rating_count = sa.Column(sa.Integer, nullable=False, server_default="0")
    brand_name = sa.Column(sa.String(120))
    warranty_period_months = sa.Column(sa.Integer)
    monthly_installment_amount = sa.Column(sa.Numeric(18, 2))
    is_active = sa.Column(sa.Boolean, nullable=False, server_default=sa.true())
    installments_available = sa.Column(
        sa.Boolean, nullable=False, server_default=sa.text("false")
    )
    __table_args__ = (
        sa.CheckConstraint(
            "selling_price >= 0 AND maximum_retail_price >= selling_price"
        ),
        sa.CheckConstraint("available_stock_quantity >= 0 AND total_rating_count >= 0"),
        sa.CheckConstraint("average_rating BETWEEN 0 AND 5"),
    )
    # Transitional fields. A missing price is unknown, never inferred from selling_price.
    base_price = sa.Column(sa.Numeric(12, 2))
    gst_rate = sa.Column(sa.Numeric(5, 2))
    status = sa.Column(sa.String(20))
    brand = synonym("brand_name")
    sku = synonym("product_stock_code")
    mrp_inr = synonym("maximum_retail_price")
    maximum_retail_price_inr = synonym("maximum_retail_price")
    price_inr = synonym("selling_price")
    selling_price_inr = synonym("selling_price")
    stock_qty = synonym("available_stock_quantity")
    avg_rating = synonym("average_rating")
    emi_available = synonym("installments_available")
    stock_keeping_unit = synonym("product_stock_code")
    title = synonym("product_name")
    description = synonym("product_description")
    image_url = synonym("product_image_url")
    stock_quantity = synonym("available_stock_quantity")
    rating_count = synonym("total_rating_count")
    monthly_installment = synonym("monthly_installment_amount")
    warranty_months = synonym("warranty_period_months")


class CartItem(Record, Base):
    __tablename__ = "shopping_cart_items"
    cart_item_id = primary_key_column()
    user_id = foreign_key_column("users.user_id")
    product_id = foreign_key_column("products.product_id")
    product_quantity = sa.Column(sa.Integer, nullable=False, server_default="1")
    __table_args__ = (
        sa.UniqueConstraint("user_id", "product_id", name="uq_cart_user_product"),
        sa.CheckConstraint("product_quantity > 0"),
    )
    item_id = synonym("cart_item_id")
    quantity = synonym("product_quantity")


class Promotion(Record, Base):
    __tablename__ = "promotional_offers"
    promotion_id = primary_key_column()
    promotion_title = required_text(200)
    promotion_description = sa.Column(sa.Text)
    banner_image_url = sa.Column(sa.String(1024))
    cashback_amount = sa.Column(sa.Numeric(18, 2))
    featured_product_id = sa.Column(sa.BigInteger, sa.ForeignKey("products.product_id"))
    offer_start_date_time = required_timestamp()
    offer_end_date_time = required_timestamp()
    __table_args__ = (
        sa.CheckConstraint("offer_end_date_time > offer_start_date_time"),
    )
    headline = synonym("promotion_title")
    description = synonym("promotion_description")
    banner_url = synonym("banner_image_url")
    starts_at = synonym("offer_start_date_time")
    ends_at = synonym("offer_end_date_time")


class ServiceBooking(Record, Base):
    __tablename__ = "service_bookings"
    booking_id = primary_key_column()
    user_id = foreign_key_column("users.user_id")
    service_id = foreign_key_column("dashboard_services.service_id")
    scheduled_service_date_time = required_timestamp()
    service_address = required_text(500)
    booking_status = required_text(20)
    __table_args__ = (
        sa.CheckConstraint(
            "booking_status IN ('REQUESTED','CONFIRMED','COMPLETED','CANCELLED')"
        ),
    )
    scheduled_at = synonym("scheduled_service_date_time")
    scheduled_service_at = synonym("scheduled_service_date_time")
    status = synonym("booking_status")


DashboardService = Service
ProductCategory = Category
FixedDepositOffer = DepositOffer
GoldInvestmentPlan = GoldSip


Base.metadata.tables["products"].append_constraint(
    sa.CheckConstraint(
        "btrim(product_stock_code) <> '' AND btrim(product_name) <> '' AND btrim(product_image_url) <> '' AND maximum_retail_price IS DISTINCT FROM 'NaN'::numeric AND selling_price IS DISTINCT FROM 'NaN'::numeric AND average_rating IS DISTINCT FROM 'NaN'::numeric AND monthly_installment_amount IS DISTINCT FROM 'NaN'::numeric AND (warranty_period_months >= 0 AND (brand_name IS NULL OR btrim(brand_name) <> '') AND (monthly_installment_amount IS NULL OR (installments_available AND monthly_installment_amount > 0)))",
        name="ck_dashboard_products",
    )
)

Base.metadata.tables["promotional_offers"].append_constraint(
    sa.CheckConstraint(
        "btrim(promotion_title) <> '' AND cashback_amount IS DISTINCT FROM 'NaN'::numeric AND (cashback_amount >= 0)",
        name="ck_dashboard_promotions",
    )
)

Base.metadata.tables["credit_offers"].append_constraint(
    sa.CheckConstraint(
        "btrim(credit_offer_type) <> '' AND btrim(lender_name) <> '' AND offered_credit_amount IS DISTINCT FROM 'NaN'::numeric AND annual_interest_rate_percent IS DISTINCT FROM 'NaN'::numeric AND monthly_installment_amount IS DISTINCT FROM 'NaN'::numeric AND (estimated_disbursement_minutes >= 0)",
        name="ck_dashboard_credit_offers",
    )
)

Base.metadata.tables["wallet_snapshots"].append_constraint(
    sa.CheckConstraint(
        "available_balance IS DISTINCT FROM 'NaN'::numeric AND btrim(kyc_status) <> ''",
        name="ck_dashboard_wallet_snapshots",
    )
)

Base.metadata.tables["autopay_mandates"].append_constraint(
    sa.CheckConstraint(
        "btrim(provider_mandate_reference) <> '' AND btrim(merchant_name) <> '' AND maximum_allowed_debit_amount IS DISTINCT FROM 'NaN'::numeric AND btrim(autopay_status) <> ''",
        name="ck_dashboard_autopay_mandates",
    )
)

Base.metadata.tables["fixed_deposit_offers"].append_constraint(
    sa.CheckConstraint(
        "btrim(bank_name) <> '' AND standard_annual_interest_rate_percent IS DISTINCT FROM 'NaN'::numeric AND senior_citizen_annual_interest_rate_percent IS DISTINCT FROM 'NaN'::numeric",
        name="ck_dashboard_deposit_offers",
    )
)

Base.metadata.tables["customer_gold_holdings"].append_constraint(
    sa.CheckConstraint(
        "total_24k_gold_weight_grams IS DISTINCT FROM 'NaN'::numeric",
        name="ck_dashboard_gold_holdings",
    )
)

Base.metadata.tables["gold_price_history"].append_constraint(
    sa.CheckConstraint(
        "price_per_gram_24k_gold IS DISTINCT FROM 'NaN'::numeric",
        name="ck_dashboard_gold_quotes",
    )
)

Base.metadata.tables["gold_investment_plans"].append_constraint(
    sa.CheckConstraint(
        "investment_amount IS DISTINCT FROM 'NaN'::numeric AND btrim(investment_frequency) <> '' AND btrim(investment_status) <> ''",
        name="ck_dashboard_gold_sips",
    )
)

Base.metadata.tables["dashboard_services"].append_constraint(
    sa.CheckConstraint(
        "btrim(service_code) <> '' AND btrim(service_name) <> '' AND btrim(service_icon_key) <> '' AND btrim(navigation_path) <> ''",
        name="ck_dashboard_dashboard_services",
    )
)

Base.metadata.tables["product_categories"].append_constraint(
    sa.CheckConstraint(
        "btrim(product_category_name) <> ''", name="ck_dashboard_product_categories"
    )
)

Base.metadata.tables["service_bookings"].append_constraint(
    sa.CheckConstraint(
        "btrim(service_address) <> '' AND btrim(booking_status) <> ''",
        name="ck_dashboard_service_bookings",
    )
)
sa.Index(
    "ix_dashboard_credit_offers",
    Base.metadata.tables["credit_offers"].c.user_id,
    Base.metadata.tables["credit_offers"].c.offer_expiry_date_time,
)
sa.Index(
    "ix_dashboard_service_bookings",
    Base.metadata.tables["service_bookings"].c.user_id,
    Base.metadata.tables["service_bookings"].c.scheduled_service_date_time,
)
sa.Index(
    "ix_dashboard_autopay_mandates",
    Base.metadata.tables["autopay_mandates"].c.user_id,
    Base.metadata.tables["autopay_mandates"].c.autopay_status,
    Base.metadata.tables["autopay_mandates"].c.next_payment_date_time,
)
