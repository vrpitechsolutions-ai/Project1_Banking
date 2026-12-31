from alembic import op
import sqlalchemy as sa

revision = "d18c4be732af"
down_revision = "9ee5343e0a81"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table('dashboard_services',
    sa.Column('service_id', sa.BigInteger(), sa.Identity(always=True), nullable=False),
    sa.Column('code', sa.String(length=40), nullable=False),
    sa.Column('title', sa.String(length=120), nullable=False),
    sa.Column('subtitle', sa.String(length=180), nullable=True),
    sa.Column('icon_key', sa.String(length=60), nullable=False),
    sa.Column('route', sa.String(length=255), nullable=False),
    sa.Column('sort_order', sa.Integer(), server_default='0', nullable=False),
    sa.Column('is_active', sa.Boolean(), server_default=sa.text('true'), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.PrimaryKeyConstraint('service_id'),
    sa.UniqueConstraint('code')
    )
    op.create_table('deposit_offers',
    sa.Column('offer_id', sa.BigInteger(), sa.Identity(always=True), nullable=False),
    sa.Column('bank_name', sa.String(length=120), nullable=False),
    sa.Column('tenure_days', sa.Integer(), nullable=False),
    sa.Column('standard_rate_pct', sa.Numeric(precision=7, scale=4), nullable=False),
    sa.Column('senior_rate_pct', sa.Numeric(precision=7, scale=4), nullable=True),
    sa.Column('valid_until', sa.DateTime(timezone=True), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.CheckConstraint('tenure_days > 0 AND standard_rate_pct >= 0 AND senior_rate_pct >= 0'),
    sa.PrimaryKeyConstraint('offer_id')
    )
    op.create_table('gold_quotes',
    sa.Column('quote_id', sa.BigInteger(), sa.Identity(always=True), nullable=False),
    sa.Column('quoted_at', sa.DateTime(timezone=True), nullable=False),
    sa.Column('inr_per_gram_24k', sa.Numeric(precision=18, scale=2), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.CheckConstraint('inr_per_gram_24k > 0'),
    sa.PrimaryKeyConstraint('quote_id'),
    sa.UniqueConstraint('quoted_at')
    )
    op.create_table('product_categories',
    sa.Column('category_id', sa.BigInteger(), sa.Identity(always=True), nullable=False),
    sa.Column('category_name', sa.String(length=100), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.PrimaryKeyConstraint('category_id'),
    sa.UniqueConstraint('category_name')
    )
    op.create_table('autopay_mandates',
    sa.Column('mandate_id', sa.BigInteger(), sa.Identity(always=True), nullable=False),
    sa.Column('user_id', sa.BigInteger(), nullable=False),
    sa.Column('provider_ref', sa.String(length=150), nullable=False),
    sa.Column('merchant', sa.String(length=120), nullable=False),
    sa.Column('limit_inr', sa.Numeric(precision=18, scale=2), nullable=False),
    sa.Column('next_debit_at', sa.DateTime(timezone=True), nullable=True),
    sa.Column('status', sa.String(length=20), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.CheckConstraint("status IN ('PENDING','ACTIVE','PAUSED','CANCELLED','EXPIRED')"),
    sa.CheckConstraint('limit_inr > 0'),
    sa.ForeignKeyConstraint(['user_id'], ['users.user_id'], ),
    sa.PrimaryKeyConstraint('mandate_id'),
    sa.UniqueConstraint('provider_ref')
    )
    op.create_index(op.f('ix_autopay_mandates_user_id'), 'autopay_mandates', ['user_id'], unique=False)
    op.create_table('credit_offers',
    sa.Column('offer_id', sa.BigInteger(), sa.Identity(always=True), nullable=False),
    sa.Column('user_id', sa.BigInteger(), nullable=False),
    sa.Column('offer_type', sa.String(length=30), nullable=False),
    sa.Column('lender', sa.String(length=120), nullable=False),
    sa.Column('amount_inr', sa.Numeric(precision=18, scale=2), nullable=False),
    sa.Column('annual_rate_pct', sa.Numeric(precision=7, scale=4), nullable=False),
    sa.Column('monthly_emi_inr', sa.Numeric(precision=18, scale=2), nullable=True),
    sa.Column('term_months', sa.Integer(), nullable=True),
    sa.Column('interest_free_days', sa.Integer(), nullable=True),
    sa.Column('expires_at', sa.DateTime(timezone=True), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.CheckConstraint("offer_type IN ('CREDIT_LINE','PERSONAL_LOAN')"),
    sa.CheckConstraint('amount_inr > 0 AND annual_rate_pct >= 0'),
    sa.CheckConstraint('monthly_emi_inr > 0 AND term_months > 0 AND interest_free_days >= 0'),
    sa.ForeignKeyConstraint(['user_id'], ['users.user_id'], ),
    sa.PrimaryKeyConstraint('offer_id')
    )
    op.create_index(op.f('ix_credit_offers_user_id'), 'credit_offers', ['user_id'], unique=False)
    op.create_table('gold_holdings',
    sa.Column('holding_id', sa.BigInteger(), sa.Identity(always=True), nullable=False),
    sa.Column('user_id', sa.BigInteger(), nullable=False),
    sa.Column('grams_24k', sa.Numeric(precision=18, scale=6), nullable=False),
    sa.Column('as_of', sa.DateTime(timezone=True), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.CheckConstraint('grams_24k >= 0'),
    sa.ForeignKeyConstraint(['user_id'], ['users.user_id'], ),
    sa.PrimaryKeyConstraint('holding_id'),
    sa.UniqueConstraint('user_id')
    )
    op.create_table('gold_sips',
    sa.Column('sip_id', sa.BigInteger(), sa.Identity(always=True), nullable=False),
    sa.Column('user_id', sa.BigInteger(), nullable=False),
    sa.Column('amount_inr', sa.Numeric(precision=18, scale=2), nullable=False),
    sa.Column('frequency', sa.String(length=10), nullable=False),
    sa.Column('status', sa.String(length=16), nullable=False),
    sa.Column('next_run_at', sa.DateTime(timezone=True), nullable=True),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.CheckConstraint("amount_inr > 0 AND frequency IN ('DAILY','MONTHLY')"),
    sa.CheckConstraint("status IN ('ACTIVE','PAUSED','CANCELLED')"),
    sa.ForeignKeyConstraint(['user_id'], ['users.user_id'], ),
    sa.PrimaryKeyConstraint('sip_id')
    )
    op.create_index(op.f('ix_gold_sips_user_id'), 'gold_sips', ['user_id'], unique=False)
    op.create_table('products',
    sa.Column('product_id', sa.BigInteger(), sa.Identity(always=True), nullable=False),
    sa.Column('category_id', sa.BigInteger(), nullable=False),
    sa.Column('sku', sa.String(length=80), nullable=False),
    sa.Column('title', sa.String(length=200), nullable=False),
    sa.Column('description', sa.Text(), nullable=True),
    sa.Column('image_url', sa.String(length=1024), nullable=False),
    sa.Column('mrp_inr', sa.Numeric(precision=18, scale=2), nullable=False),
    sa.Column('price_inr', sa.Numeric(precision=18, scale=2), nullable=False),
    sa.Column('stock_qty', sa.Integer(), server_default='0', nullable=False),
    sa.Column('avg_rating', sa.Numeric(precision=3, scale=2), nullable=True),
    sa.Column('rating_count', sa.Integer(), server_default='0', nullable=False),
    sa.Column('emi_available', sa.Boolean(), server_default=sa.text('false'), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.CheckConstraint('avg_rating BETWEEN 0 AND 5'),
    sa.CheckConstraint('price_inr >= 0 AND mrp_inr >= price_inr'),
    sa.CheckConstraint('stock_qty >= 0 AND rating_count >= 0'),
    sa.ForeignKeyConstraint(['category_id'], ['product_categories.category_id'], ),
    sa.PrimaryKeyConstraint('product_id'),
    sa.UniqueConstraint('sku')
    )
    op.create_index(op.f('ix_products_category_id'), 'products', ['category_id'], unique=False)
    op.create_table('service_bookings',
    sa.Column('booking_id', sa.BigInteger(), sa.Identity(always=True), nullable=False),
    sa.Column('user_id', sa.BigInteger(), nullable=False),
    sa.Column('service_id', sa.BigInteger(), nullable=False),
    sa.Column('scheduled_at', sa.DateTime(timezone=True), nullable=False),
    sa.Column('service_address', sa.String(length=500), nullable=False),
    sa.Column('status', sa.String(length=20), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.CheckConstraint("status IN ('REQUESTED','CONFIRMED','COMPLETED','CANCELLED')"),
    sa.ForeignKeyConstraint(['service_id'], ['dashboard_services.service_id'], ),
    sa.ForeignKeyConstraint(['user_id'], ['users.user_id'], ),
    sa.PrimaryKeyConstraint('booking_id')
    )
    op.create_index(op.f('ix_service_bookings_service_id'), 'service_bookings', ['service_id'], unique=False)
    op.create_index(op.f('ix_service_bookings_user_id'), 'service_bookings', ['user_id'], unique=False)
    op.create_table('wallet_snapshots',
    sa.Column('wallet_id', sa.BigInteger(), sa.Identity(always=True), nullable=False),
    sa.Column('user_id', sa.BigInteger(), nullable=False),
    sa.Column('available_inr', sa.Numeric(precision=18, scale=2), nullable=False),
    sa.Column('kyc_status', sa.String(length=24), nullable=False),
    sa.Column('as_of', sa.DateTime(timezone=True), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.CheckConstraint('available_inr >= 0'),
    sa.ForeignKeyConstraint(['user_id'], ['users.user_id'], ),
    sa.PrimaryKeyConstraint('wallet_id'),
    sa.UniqueConstraint('user_id')
    )
    op.create_table('cart_items',
    sa.Column('item_id', sa.BigInteger(), sa.Identity(always=True), nullable=False),
    sa.Column('user_id', sa.BigInteger(), nullable=False),
    sa.Column('product_id', sa.BigInteger(), nullable=False),
    sa.Column('quantity', sa.Integer(), server_default='1', nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.CheckConstraint('quantity > 0'),
    sa.ForeignKeyConstraint(['product_id'], ['products.product_id'], ),
    sa.ForeignKeyConstraint(['user_id'], ['users.user_id'], ),
    sa.PrimaryKeyConstraint('item_id'),
    sa.UniqueConstraint('user_id', 'product_id', name='uq_cart_user_product')
    )
    op.create_index(op.f('ix_cart_items_product_id'), 'cart_items', ['product_id'], unique=False)
    op.create_index(op.f('ix_cart_items_user_id'), 'cart_items', ['user_id'], unique=False)
    op.create_table('promotions',
    sa.Column('promotion_id', sa.BigInteger(), sa.Identity(always=True), nullable=False),
    sa.Column('headline', sa.String(length=200), nullable=False),
    sa.Column('description', sa.Text(), nullable=True),
    sa.Column('banner_url', sa.String(length=1024), nullable=True),
    sa.Column('action_label', sa.String(length=60), nullable=False),
    sa.Column('route', sa.String(length=255), nullable=False),
    sa.Column('featured_product_id', sa.BigInteger(), nullable=True),
    sa.Column('starts_at', sa.DateTime(timezone=True), nullable=False),
    sa.Column('ends_at', sa.DateTime(timezone=True), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.CheckConstraint('ends_at > starts_at'),
    sa.ForeignKeyConstraint(['featured_product_id'], ['products.product_id'], ),
    sa.PrimaryKeyConstraint('promotion_id')
    )


def downgrade() -> None:
    op.drop_table('promotions')
    op.drop_index(op.f('ix_cart_items_user_id'), table_name='cart_items')
    op.drop_index(op.f('ix_cart_items_product_id'), table_name='cart_items')
    op.drop_table('cart_items')
    op.drop_table('wallet_snapshots')
    op.drop_index(op.f('ix_service_bookings_user_id'), table_name='service_bookings')
    op.drop_index(op.f('ix_service_bookings_service_id'), table_name='service_bookings')
    op.drop_table('service_bookings')
    op.drop_index(op.f('ix_products_category_id'), table_name='products')
    op.drop_table('products')
    op.drop_index(op.f('ix_gold_sips_user_id'), table_name='gold_sips')
    op.drop_table('gold_sips')
    op.drop_table('gold_holdings')
    op.drop_index(op.f('ix_credit_offers_user_id'), table_name='credit_offers')
    op.drop_table('credit_offers')
    op.drop_index(op.f('ix_autopay_mandates_user_id'), table_name='autopay_mandates')
    op.drop_table('autopay_mandates')
    op.drop_table('product_categories')
    op.drop_table('gold_quotes')
    op.drop_table('deposit_offers')
    op.drop_table('dashboard_services')
