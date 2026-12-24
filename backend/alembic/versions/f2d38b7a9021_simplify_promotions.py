from alembic import op
import sqlalchemy as sa

revision = "f2d38b7a9021"
down_revision = "c18a9d0f724e"
branch_labels = None
depends_on = None

TABLE = "promotional_offers"
CHECK = "ck_dashboard_promotions"
RULE = "btrim(promotion_title) <> '' AND cashback_amount IS DISTINCT FROM 'NaN'::numeric AND (cashback_amount >= 0)"


def upgrade():
    op.drop_constraint(CHECK, TABLE, type_="check")
    op.drop_column(TABLE, "button_text")
    op.drop_column(TABLE, "navigation_path")
    op.create_check_constraint(CHECK, TABLE, RULE)


def downgrade():
    op.drop_constraint(CHECK, TABLE, type_="check")
    # Placeholder values for surviving rows. Restore previous values from backup.
    for field, size, default in [
        ("button_text", 60, "Shop Now"),
        ("navigation_path", 255, "/offers"),
    ]:
        op.add_column(TABLE, sa.Column(field, sa.String(size), nullable=False, server_default=default))
        op.alter_column(TABLE, field, server_default=None)
    op.create_check_constraint(CHECK, TABLE, RULE + " AND btrim(button_text) <> '' AND btrim(navigation_path) <> ''")
