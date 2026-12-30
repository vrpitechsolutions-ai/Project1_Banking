"""Upgrade original dashboard to 123 columns."""
from alembic import op
import sqlalchemy as sa
revision = "c18a9d0f724e"
down_revision = "b62f18c04da7"
branch_labels = None
depends_on = None


RENAMES = [
    ("wallet_snapshots", "available_inr", "available_balance_rupees"),
    ("wallet_snapshots", "as_of", "balance_effective_at"),
    ("autopay_mandates", "provider_ref", "provider_mandate_reference"),
    ("autopay_mandates", "merchant", "merchant_name"),
    ("autopay_mandates", "limit_inr", "debit_limit_rupees"),
    ("credit_offers", "lender", "lender_name"),
    ("credit_offers", "amount_inr", "credit_amount_rupees"),
    ("credit_offers", "annual_rate_pct", "annual_interest_rate_percent"),
    ("credit_offers", "monthly_emi_inr", "monthly_installment_rupees"),
    ("credit_offers", "term_months", "repayment_term_months"),
    ("deposit_offers", "standard_rate_pct", "standard_annual_interest_rate_percent"),
    (
        "deposit_offers",
        "senior_rate_pct",
        "senior_citizen_annual_interest_rate_percent",
    ),
    ("gold_holdings", "grams_24k", "gold_weight_24k_grams"),
    ("gold_holdings", "as_of", "holding_effective_at"),
    ("gold_quotes", "inr_per_gram_24k", "price_per_gram_24k_rupees"),
    ("gold_sips", "amount_inr", "investment_amount_rupees"),
    ("gold_sips", "frequency", "investment_frequency"),
    ("gold_sips", "next_run_at", "next_investment_at"),
    ("dashboard_services", "code", "service_code"),
    ("dashboard_services", "route", "navigation_path"),
    ("dashboard_services", "sort_order", "display_order"),
    ("products", "sku", "stock_keeping_unit"),
    ("products", "mrp_inr", "maximum_retail_price_rupees"),
    ("products", "price_inr", "selling_price_rupees"),
    ("products", "stock_qty", "stock_quantity"),
    ("products", "avg_rating", "average_rating"),
    ("products", "emi_available", "installments_available"),
    ("promotions", "action_label", "button_label"),
    ("promotions", "route", "navigation_path"),
    ("service_bookings", "scheduled_at", "scheduled_service_at"),
]
CHECKS_0 = {
    "products": "btrim(stock_keeping_unit) <> '' AND btrim(title) <> '' AND btrim(image_url) <> '' AND maximum_retail_price_rupees IS DISTINCT FROM 'NaN'::numeric AND selling_price_rupees IS DISTINCT FROM 'NaN'::numeric AND average_rating IS DISTINCT FROM 'NaN'::numeric AND monthly_installment_rupees IS DISTINCT FROM 'NaN'::numeric AND (warranty_months >= 0 AND (brand_name IS NULL OR btrim(brand_name) <> '') AND (monthly_installment_rupees IS NULL OR (installments_available AND monthly_installment_rupees > 0)))",
    "promotions": "btrim(headline) <> '' AND btrim(button_label) <> '' AND btrim(navigation_path) <> '' AND cashback_amount_rupees IS DISTINCT FROM 'NaN'::numeric AND (cashback_amount_rupees >= 0)",
    "credit_offers": "btrim(offer_type) <> '' AND btrim(lender_name) <> '' AND credit_amount_rupees IS DISTINCT FROM 'NaN'::numeric AND annual_interest_rate_percent IS DISTINCT FROM 'NaN'::numeric AND monthly_installment_rupees IS DISTINCT FROM 'NaN'::numeric AND (estimated_disbursement_minutes >= 0)",
    "wallet_snapshots": "available_balance_rupees IS DISTINCT FROM 'NaN'::numeric AND btrim(kyc_status) <> ''",
    "autopay_mandates": "btrim(provider_mandate_reference) <> '' AND btrim(merchant_name) <> '' AND debit_limit_rupees IS DISTINCT FROM 'NaN'::numeric AND btrim(status) <> ''",
    "deposit_offers": "btrim(bank_name) <> '' AND standard_annual_interest_rate_percent IS DISTINCT FROM 'NaN'::numeric AND senior_citizen_annual_interest_rate_percent IS DISTINCT FROM 'NaN'::numeric",
    "gold_holdings": "gold_weight_24k_grams IS DISTINCT FROM 'NaN'::numeric",
    "gold_quotes": "price_per_gram_24k_rupees IS DISTINCT FROM 'NaN'::numeric",
    "gold_sips": "investment_amount_rupees IS DISTINCT FROM 'NaN'::numeric AND btrim(investment_frequency) <> '' AND btrim(status) <> ''",
    "dashboard_services": "btrim(service_code) <> '' AND btrim(title) <> '' AND btrim(icon_key) <> '' AND btrim(navigation_path) <> ''",
    "product_categories": "btrim(category_name) <> ''",
    "service_bookings": "btrim(service_address) <> '' AND btrim(status) <> ''",
}
INDEXES_0 = [
    ("credit_offers", "user_id", "expires_at"),
    ("service_bookings", "user_id", "scheduled_service_at"),
    ("autopay_mandates", "user_id", "status", "next_debit_at"),
]


def _up0():
    for t, old, new in RENAMES:
        op.alter_column(t, old, new_column_name=new)
    op.add_column("products", sa.Column("brand_name", sa.String(120)))
    op.add_column("products", sa.Column("warranty_months", sa.Integer))
    op.add_column(
        "products", sa.Column("monthly_installment_rupees", sa.Numeric(18, 2))
    )
    op.add_column(
        "products",
        sa.Column("is_active", sa.Boolean, nullable=False, server_default=sa.true()),
    )
    op.add_column("promotions", sa.Column("cashback_amount_rupees", sa.Numeric(18, 2)))
    op.add_column(
        "credit_offers", sa.Column("estimated_disbursement_minutes", sa.Integer)
    )
    for t, expr in CHECKS_0.items():
        op.create_check_constraint("ck_dashboard_" + t, t, expr)
    for t, *cols in INDEXES_0:
        op.create_index("ix_dashboard_" + t, t, cols)


def _down0():
    op.execute(
        "LOCK TABLE products, promotions, credit_offers IN ACCESS EXCLUSIVE MODE"
    )
    op.execute(
        """DO $$ BEGIN IF EXISTS (SELECT FROM products WHERE brand_name IS NOT NULL OR warranty_months IS NOT NULL OR monthly_installment_rupees IS NOT NULL OR NOT is_active)
    OR EXISTS (SELECT FROM promotions WHERE cashback_amount_rupees IS NOT NULL)
    OR EXISTS (SELECT FROM credit_offers WHERE estimated_disbursement_minutes IS NOT NULL)
    THEN RAISE EXCEPTION 'Archive new dashboard data before removing columns'; END IF; END $$"""
    )
    for t, *cols in INDEXES_0:
        op.drop_index("ix_dashboard_" + t, table_name=t)
    for t in CHECKS_0:
        op.drop_constraint("ck_dashboard_" + t, t, type_="check")
    for col in [
        "brand_name",
        "warranty_months",
        "monthly_installment_rupees",
        "is_active",
    ]:
        op.drop_column("products", col)
    op.drop_column("promotions", "cashback_amount_rupees")
    op.drop_column("credit_offers", "estimated_disbursement_minutes")
    for t, old, new in reversed(RENAMES):
        op.alter_column(t, new, new_column_name=old)



def _up1():
    op.add_column(
        "wallet_snapshots",
        sa.Column("last_credited_amount_rupees", sa.Numeric(18, 2), nullable=True),
    )
    op.add_column(
        "wallet_snapshots",
        sa.Column("last_credited_from_app", sa.String(100), nullable=True),
    )
    op.add_column(
        "wallet_snapshots",
        sa.Column("last_credited_from_name", sa.String(120), nullable=True),
    )
    op.add_column(
        "wallet_snapshots",
        sa.Column("last_credited_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.add_column(
        "wallet_snapshots",
        sa.Column("last_debited_amount_rupees", sa.Numeric(18, 2), nullable=True),
    )
    op.add_column(
        "wallet_snapshots",
        sa.Column("last_debited_through_app", sa.String(100), nullable=True),
    )
    op.add_column(
        "wallet_snapshots",
        sa.Column("last_debited_to_name", sa.String(120), nullable=True),
    )
    op.add_column(
        "wallet_snapshots",
        sa.Column("last_debited_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.create_check_constraint(
        "ck_wallet_last_credited",
        "wallet_snapshots",
        "(last_credited_amount_rupees IS NULL AND last_credited_at IS NULL AND last_credited_from_app IS NULL AND last_credited_from_name IS NULL)\n OR (last_credited_amount_rupees IS NOT NULL AND last_credited_amount_rupees > 0 AND last_credited_amount_rupees <> 'NaN'::numeric AND last_credited_at IS NOT NULL\n AND (last_credited_from_app IS NULL OR btrim(last_credited_from_app) <> '') AND (last_credited_from_name IS NULL OR btrim(last_credited_from_name) <> ''))",
    )
    op.create_check_constraint(
        "ck_wallet_last_debited",
        "wallet_snapshots",
        "(last_debited_amount_rupees IS NULL AND last_debited_at IS NULL AND last_debited_through_app IS NULL AND last_debited_to_name IS NULL)\n OR (last_debited_amount_rupees IS NOT NULL AND last_debited_amount_rupees > 0 AND last_debited_amount_rupees <> 'NaN'::numeric AND last_debited_at IS NOT NULL\n AND (last_debited_through_app IS NULL OR btrim(last_debited_through_app) <> '') AND (last_debited_to_name IS NULL OR btrim(last_debited_to_name) <> ''))",
    )


def _down1():
    op.execute("LOCK TABLE wallet_snapshots IN ACCESS EXCLUSIVE MODE")
    op.execute(
        """DO $$ BEGIN IF EXISTS (SELECT 1 FROM wallet_snapshots WHERE last_credited_at IS NOT NULL OR last_debited_at IS NOT NULL) THEN RAISE EXCEPTION 'Rollback blocked: wallet details exist'; END IF; END $$"""
    )
    op.drop_constraint("ck_wallet_last_credited", "wallet_snapshots", type_="check")
    op.drop_constraint("ck_wallet_last_debited", "wallet_snapshots", type_="check")
    op.drop_column("wallet_snapshots", "last_credited_amount_rupees")
    op.drop_column("wallet_snapshots", "last_credited_from_app")
    op.drop_column("wallet_snapshots", "last_credited_from_name")
    op.drop_column("wallet_snapshots", "last_credited_at")
    op.drop_column("wallet_snapshots", "last_debited_amount_rupees")
    op.drop_column("wallet_snapshots", "last_debited_through_app")
    op.drop_column("wallet_snapshots", "last_debited_to_name")
    op.drop_column("wallet_snapshots", "last_debited_at")


FIELDS = [
    ("wallet_snapshots", "available_balance"),
    ("wallet_snapshots", "last_credited_amount"),
    ("wallet_snapshots", "last_debited_amount"),
    ("autopay_mandates", "debit_limit"),
    ("credit_offers", "credit_amount"),
    ("credit_offers", "monthly_installment"),
    ("gold_quotes", "price_per_gram_24k"),
    ("gold_sips", "investment_amount"),
    ("products", "maximum_retail_price"),
    ("products", "selling_price"),
    ("products", "monthly_installment"),
    ("promotions", "cashback_amount"),
]


def _up2():
    for table, field in FIELDS:
        op.alter_column(table, field + "_rupees", new_column_name=field)

    op.drop_column("wallet_snapshots", "balance_effective_at")
    op.drop_column("gold_holdings", "holding_effective_at")


def _down2():

    op.execute(
        """DO $$ BEGIN IF EXISTS (SELECT FROM wallet_snapshots) OR EXISTS (SELECT FROM gold_holdings) THEN RAISE EXCEPTION 'Restore original timestamps from backup before reverting a populated database'; END IF; END $$"""
    )
    op.add_column(
        "wallet_snapshots",
        sa.Column("balance_effective_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.add_column(
        "gold_holdings",
        sa.Column("holding_effective_at", sa.DateTime(timezone=True), nullable=False),
    )

    for table, field in reversed(FIELDS):
        op.alter_column(table, field, new_column_name=field + "_rupees")


TABLES = {
    "deposit_offers": "fixed_deposit_offers",
    "gold_holdings": "customer_gold_holdings",
    "gold_quotes": "gold_price_history",
    "gold_sips": "gold_investment_plans",
    "cart_items": "shopping_cart_items",
    "promotions": "promotional_offers",
}
COLUMNS = [
    ("wallet_snapshots", "last_credited_from_name", "last_credit_sender_name"),
    ("wallet_snapshots", "last_credited_from_app", "last_credit_app_name"),
    ("wallet_snapshots", "last_credited_at", "last_credit_date_time"),
    ("wallet_snapshots", "last_debited_to_name", "last_debit_receiver_name"),
    ("wallet_snapshots", "last_debited_through_app", "last_debit_app_name"),
    ("wallet_snapshots", "last_debited_at", "last_debit_date_time"),
    ("autopay_mandates", "debit_limit", "maximum_allowed_debit_amount"),
    ("autopay_mandates", "next_debit_at", "next_payment_date_time"),
    ("autopay_mandates", "status", "autopay_status"),
    ("credit_offers", "offer_id", "credit_offer_id"),
    ("credit_offers", "offer_type", "credit_offer_type"),
    ("credit_offers", "credit_amount", "offered_credit_amount"),
    ("credit_offers", "monthly_installment", "monthly_installment_amount"),
    ("credit_offers", "repayment_term_months", "repayment_duration_months"),
    ("credit_offers", "expires_at", "offer_expiry_date_time"),
    ("fixed_deposit_offers", "offer_id", "fixed_deposit_offer_id"),
    ("fixed_deposit_offers", "tenure_days", "deposit_duration_days"),
    ("fixed_deposit_offers", "valid_until", "offer_expiry_date_time"),
    ("customer_gold_holdings", "holding_id", "gold_holding_id"),
    ("customer_gold_holdings", "gold_weight_24k_grams", "total_24k_gold_weight_grams"),
    ("gold_price_history", "quote_id", "gold_price_id"),
    ("gold_price_history", "price_per_gram_24k", "price_per_gram_24k_gold"),
    ("gold_price_history", "quoted_at", "price_date_time"),
    ("gold_investment_plans", "sip_id", "gold_investment_plan_id"),
    ("gold_investment_plans", "status", "investment_status"),
    ("gold_investment_plans", "next_investment_at", "next_investment_date_time"),
    ("dashboard_services", "title", "service_name"),
    ("dashboard_services", "subtitle", "service_description"),
    ("dashboard_services", "icon_key", "service_icon_key"),
    ("product_categories", "category_id", "product_category_id"),
    ("product_categories", "category_name", "product_category_name"),
    ("products", "category_id", "product_category_id"),
    ("products", "stock_keeping_unit", "product_stock_code"),
    ("products", "title", "product_name"),
    ("products", "description", "product_description"),
    ("products", "image_url", "product_image_url"),
    ("products", "stock_quantity", "available_stock_quantity"),
    ("products", "rating_count", "total_rating_count"),
    ("products", "monthly_installment", "monthly_installment_amount"),
    ("products", "warranty_months", "warranty_period_months"),
    ("shopping_cart_items", "item_id", "cart_item_id"),
    ("shopping_cart_items", "quantity", "product_quantity"),
    ("promotional_offers", "headline", "promotion_title"),
    ("promotional_offers", "description", "promotion_description"),
    ("promotional_offers", "banner_url", "banner_image_url"),
    ("promotional_offers", "button_label", "button_text"),
    ("promotional_offers", "starts_at", "offer_start_date_time"),
    ("promotional_offers", "ends_at", "offer_end_date_time"),
    ("service_bookings", "scheduled_service_at", "scheduled_service_date_time"),
    ("service_bookings", "status", "booking_status"),
]
INDEXES_3 = {
    "ix_gold_sips_user_id": "ix_gold_investment_plans_user_id",
    "ix_cart_items_product_id": "ix_shopping_cart_items_product_id",
    "ix_cart_items_user_id": "ix_shopping_cart_items_user_id",
}
CHECKS_3 = {
    "ck_autopay_last_payment": "(last_debited_amount IS NULL AND last_debit_date_time IS NULL) OR (last_debited_amount IS NOT NULL AND last_debited_amount > 0 AND last_debited_amount <> 'NaN'::numeric AND last_debit_date_time IS NOT NULL)",
    "ck_autopay_frequency": "payment_frequency IS NULL OR payment_frequency IN ('DAILY','WEEKLY','MONTHLY','QUARTERLY','YEARLY')",
}


def _up3():
    for old, new in TABLES.items():
        op.rename_table(old, new)
    for t, old, new in COLUMNS:
        op.alter_column(t, old, new_column_name=new)
    for old, new in INDEXES_3.items():
        op.execute(f'ALTER INDEX "{old}" RENAME TO "{new}"')
    op.add_column(
        "autopay_mandates", sa.Column("last_debited_amount", sa.Numeric(18, 2))
    )
    op.add_column(
        "autopay_mandates",
        sa.Column("last_debit_date_time", sa.DateTime(timezone=True)),
    )
    op.add_column("autopay_mandates", sa.Column("payment_frequency", sa.String(20)))
    for name, sql in CHECKS_3.items():
        op.create_check_constraint(name, "autopay_mandates", sql)


def _down3():
    op.execute("LOCK TABLE autopay_mandates IN ACCESS EXCLUSIVE MODE")
    op.execute(
        """DO $$ BEGIN IF EXISTS (SELECT FROM autopay_mandates WHERE last_debited_amount IS NOT NULL OR last_debit_date_time IS NOT NULL OR payment_frequency IS NOT NULL) THEN RAISE EXCEPTION 'Rollback blocked because new AutoPay data exists'; END IF; END $$"""
    )
    for name in CHECKS_3:
        op.drop_constraint(name, "autopay_mandates", type_="check")
    for col in ["payment_frequency", "last_debit_date_time", "last_debited_amount"]:
        op.drop_column("autopay_mandates", col)
    for old, new in INDEXES_3.items():
        op.execute(f'ALTER INDEX "{new}" RENAME TO "{old}"')
    for t, old, new in reversed(COLUMNS):
        op.alter_column(t, new, new_column_name=old)
    for old, new in reversed(list(TABLES.items())):
        op.rename_table(new, old)

def upgrade():
    op.execute("LOCK TABLE wallet_snapshots, gold_holdings IN ACCESS EXCLUSIVE MODE")
    op.execute("""DO $$ BEGIN IF EXISTS (SELECT FROM wallet_snapshots) OR EXISTS (SELECT FROM gold_holdings) THEN RAISE EXCEPTION 'Stopped to preserve existing wallet or gold timestamps. Review and archive before migrating.'; END IF; END $$""")
    _up0()
    _up1()
    _up2()
    _up3()

def downgrade():
    _down3()
    _down2()
    _down1()
    _down0()

