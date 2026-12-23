from alembic import op
import sqlalchemy as sa

revision = "a18f7c3d92b6"
down_revision = "d18c4be732af"
branch_labels = None
depends_on = None


def upgrade():
    op.create_index(
        "ux_booking_owner", "service_bookings", ["booking_id", "user_id"], unique=True
    )
    op.create_table(
        "support_categories",
        sa.Column(
            "category_id", sa.BigInteger(), sa.Identity(always=True), nullable=False
        ),
        sa.Column("code", sa.String(length=40), nullable=False),
        sa.Column("title", sa.String(length=100), nullable=False),
        sa.Column(
            "is_active", sa.Boolean(), server_default=sa.text("true"), nullable=False
        ),
        sa.PrimaryKeyConstraint("category_id"),
        sa.UniqueConstraint("code"),
    )
    op.create_table(
        "user_addresses",
        sa.Column(
            "address_id", sa.BigInteger(), sa.Identity(always=True), nullable=False
        ),
        sa.Column("user_id", sa.BigInteger(), nullable=False),
        sa.Column("label", sa.String(length=80), nullable=False),
        sa.Column("recipient", sa.String(length=100), nullable=False),
        sa.Column("phone", sa.String(length=20), nullable=False),
        sa.Column("address_line1", sa.String(length=200), nullable=False),
        sa.Column("address_line2", sa.String(length=200), nullable=True),
        sa.Column("city", sa.String(length=100), nullable=False),
        sa.Column("state", sa.String(length=100), nullable=False),
        sa.Column("pincode", sa.String(length=6), nullable=False),
        sa.Column("delivery_notes", sa.String(length=300), nullable=True),
        sa.Column(
            "is_default", sa.Boolean(), server_default=sa.text("false"), nullable=False
        ),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.CheckConstraint("pincode ~ '^[1-9][0-9]{5}$'", name="ck_address_india_pin"),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["users.user_id"],
        ),
        sa.PrimaryKeyConstraint("address_id"),
    )
    op.create_index("ix_address_user", "user_addresses", ["user_id"], unique=False)
    op.create_index(
        "ux_default_address",
        "user_addresses",
        ["user_id"],
        unique=True,
        postgresql_where=sa.text("is_default"),
    )
    op.create_table(
        "support_tickets",
        sa.Column(
            "ticket_id", sa.BigInteger(), sa.Identity(always=True), nullable=False
        ),
        sa.Column("user_id", sa.BigInteger(), nullable=False),
        sa.Column("category_id", sa.BigInteger(), nullable=False),
        sa.Column("booking_id", sa.BigInteger(), nullable=True),
        sa.Column("external_reference", sa.String(length=100), nullable=True),
        sa.Column("subject", sa.String(length=200), nullable=False),
        sa.Column("description", sa.String(length=1000), nullable=False),
        sa.Column(
            "priority", sa.String(length=10), server_default="MEDIUM", nullable=False
        ),
        sa.Column(
            "status", sa.String(length=16), server_default="OPEN", nullable=False
        ),
        sa.Column("sla_due_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.CheckConstraint(
            "btrim(subject) <> '' AND btrim(description) <> ''", name="ck_ticket_text"
        ),
        sa.CheckConstraint(
            "priority IN ('LOW','MEDIUM','HIGH')", name="ck_ticket_priority"
        ),
        sa.CheckConstraint(
            "status IN ('OPEN','IN_PROGRESS','RESOLVED')", name="ck_ticket_status"
        ),
        sa.CheckConstraint("sla_due_at >= created_at", name="ck_ticket_due"),
        sa.ForeignKeyConstraint(
            ["booking_id", "user_id"],
            ["service_bookings.booking_id", "service_bookings.user_id"],
            name="fk_ticket_owned_booking",
        ),
        sa.ForeignKeyConstraint(
            ["category_id"],
            ["support_categories.category_id"],
        ),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["users.user_id"],
        ),
        sa.PrimaryKeyConstraint("ticket_id"),
    )
    op.create_index(
        "ix_ticket_user_time",
        "support_tickets",
        ["user_id", "created_at"],
        unique=False,
    )
    op.create_table(
        "ticket_attachments",
        sa.Column(
            "attachment_id", sa.BigInteger(), sa.Identity(always=True), nullable=False
        ),
        sa.Column("ticket_id", sa.BigInteger(), nullable=False),
        sa.Column("original_filename", sa.String(length=255), nullable=False),
        sa.Column("storage_key", sa.String(length=500), nullable=False),
        sa.Column("mime_type", sa.String(length=40), nullable=False),
        sa.Column("size_bytes", sa.Integer(), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.CheckConstraint(
            "mime_type IN ('image/png','image/jpeg','application/pdf')",
            name="ck_attachment_type",
        ),
        sa.CheckConstraint(
            "size_bytes BETWEEN 1 AND 10485760", name="ck_attachment_size"
        ),
        sa.ForeignKeyConstraint(
            ["ticket_id"],
            ["support_tickets.ticket_id"],
        ),
        sa.PrimaryKeyConstraint("attachment_id"),
        sa.UniqueConstraint("storage_key"),
    )
    op.create_index(
        op.f("ix_ticket_attachments_ticket_id"),
        "ticket_attachments",
        ["ticket_id"],
        unique=False,
    )
    op.create_table(
        "ticket_updates",
        sa.Column(
            "update_id", sa.BigInteger(), sa.Identity(always=True), nullable=False
        ),
        sa.Column("ticket_id", sa.BigInteger(), nullable=False),
        sa.Column("author_id", sa.BigInteger(), nullable=True),
        sa.Column("status", sa.String(length=16), nullable=False),
        sa.Column("message", sa.String(length=1000), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.CheckConstraint("btrim(message) <> ''", name="ck_update_message"),
        sa.CheckConstraint(
            "status IN ('OPEN','IN_PROGRESS','RESOLVED')", name="ck_update_status"
        ),
        sa.ForeignKeyConstraint(
            ["author_id"],
            ["users.user_id"],
        ),
        sa.ForeignKeyConstraint(
            ["ticket_id"],
            ["support_tickets.ticket_id"],
        ),
        sa.PrimaryKeyConstraint("update_id"),
    )
    op.create_index(
        "ix_update_ticket_id",
        "ticket_updates",
        ["ticket_id", "update_id"],
        unique=False,
    )
    op.execute("""
        INSERT INTO support_categories(code,title) VALUES
        ('ORDER','Order & Delivery Issue'), ('SERVICE','Doorstep Service'),
        ('REFUND','Payment & Refund'), ('INVOICE','Warranty & Invoicing')
    """)
    op.execute("""
        CREATE FUNCTION sync_ticket_update() RETURNS trigger LANGUAGE plpgsql AS $$
        BEGIN
            UPDATE support_tickets SET status = NEW.status, updated_at = clock_timestamp()
            WHERE ticket_id = NEW.ticket_id;
            RETURN NEW;
        END;
        $$
    """)
    op.execute(
        "CREATE TRIGGER ticket_follow_up AFTER INSERT ON ticket_updates FOR EACH ROW EXECUTE FUNCTION sync_ticket_update()"
    )


def downgrade():
    op.execute("DROP TRIGGER ticket_follow_up ON ticket_updates")
    op.execute("DROP FUNCTION sync_ticket_update()")
    op.drop_index("ix_update_ticket_id", table_name="ticket_updates")
    op.drop_table("ticket_updates")
    op.drop_index(
        op.f("ix_ticket_attachments_ticket_id"), table_name="ticket_attachments"
    )
    op.drop_table("ticket_attachments")
    op.drop_index("ix_ticket_user_time", table_name="support_tickets")
    op.drop_table("support_tickets")
    op.drop_index(
        "ux_default_address",
        table_name="user_addresses",
        postgresql_where=sa.text("is_default"),
    )
    op.drop_index("ix_address_user", table_name="user_addresses")
    op.drop_table("user_addresses")
    op.drop_table("support_categories")
    op.drop_index("ux_booking_owner", table_name="service_bookings")
