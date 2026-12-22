from alembic import op
import sqlalchemy as sa

revision = "ac720fd839e1"
down_revision = "f2d38b7a9021"
branch_labels = None
depends_on = None

RENAMES = [
    ("user_addresses", "label", "address_type"),
    ("user_addresses", "recipient", "receiver_name"),
    ("user_addresses", "phone", "receiver_mobile_number"),
    ("user_addresses", "address_line1", "house_and_building_number"),
    ("user_addresses", "address_line2", "area_name"),
    ("user_addresses", "pincode", "pin_code"),
    ("user_addresses", "is_default", "is_default_address"),
    ("support_categories", "category_id", "support_category_id"),
    ("support_categories", "code", "complaint_type"),
    ("support_categories", "title", "category_name"),
    ("support_tickets", "category_id", "support_category_id"),
    ("support_tickets", "subject", "ticket_subject"),
    ("support_tickets", "description", "issue_description"),
    ("support_tickets", "priority", "ticket_priority"),
    ("support_tickets", "status", "ticket_status"),
    ("ticket_attachments", "original_filename", "uploaded_file_name"),
    ("ticket_attachments", "storage_key", "stored_file_path"),
    ("ticket_attachments", "mime_type", "file_type"),
    ("ticket_attachments", "size_bytes", "uploaded_file_size_bytes"),
    ("ticket_attachments", "created_at", "file_upload_date_time"),
    ("ticket_updates", "update_id", "ticket_update_id"),
    ("ticket_updates", "author_id", "message_sender_user_id"),
    ("ticket_updates", "status", "ticket_status"),
    ("ticket_updates", "message", "follow_up_message"),
]


def upgrade():
    op.execute(
        "LOCK TABLE user_addresses, support_tickets, ticket_updates IN ACCESS EXCLUSIVE MODE"
    )
    op.execute("""DO $$ BEGIN
    IF EXISTS (SELECT FROM user_addresses WHERE delivery_notes IS NOT NULL)
    OR EXISTS (SELECT FROM support_tickets WHERE booking_id IS NOT NULL OR external_reference IS NOT NULL OR sla_due_at IS NOT NULL)
    THEN RAISE EXCEPTION 'Stopped to preserve address instructions or ticket references and deadlines. Review existing data.'; END IF;
    END $$""")
    op.drop_constraint("fk_ticket_owned_booking", "support_tickets", type_="foreignkey")
    op.drop_constraint("ck_ticket_due", "support_tickets", type_="check")
    for c in ("booking_id", "external_reference", "sla_due_at"):
        op.drop_column("support_tickets", c)
    op.drop_column("user_addresses", "delivery_notes")
    for t, a, b in RENAMES:
        op.alter_column(t, a, new_column_name=b)
    op.add_column(
        "support_tickets", sa.Column("assigned_support_employee_id", sa.BigInteger())
    )
    op.create_foreign_key(
        "fk_ticket_assignee",
        "support_tickets",
        "users",
        ["assigned_support_employee_id"],
        ["user_id"],
    )
    op.create_index(
        "ix_ticket_assignee_status",
        "support_tickets",
        ["assigned_support_employee_id", "ticket_status"],
    )
    op.execute(
        """CREATE FUNCTION support_ticket_clock_40() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN NEW.updated_at=clock_timestamp(); RETURN NEW; END; $$"""
    )
    op.execute(
        "CREATE TRIGGER support_ticket_clock_40 BEFORE UPDATE ON support_tickets FOR EACH ROW EXECUTE FUNCTION support_ticket_clock_40()"
    )
    op.execute(
        """CREATE OR REPLACE FUNCTION sync_ticket_update() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN UPDATE support_tickets SET ticket_status=NEW.ticket_status WHERE ticket_id=NEW.ticket_id; RETURN NEW; END; $$"""
    )


def downgrade():
    op.execute("LOCK TABLE support_tickets, ticket_updates IN ACCESS EXCLUSIVE MODE")
    op.execute(
        """DO $$ BEGIN IF EXISTS (SELECT FROM support_tickets WHERE assigned_support_employee_id IS NOT NULL) THEN RAISE EXCEPTION 'Rollback blocked to preserve employee assignments'; END IF; END $$"""
    )
    op.execute("DROP TRIGGER support_ticket_clock_40 ON support_tickets")
    op.execute("DROP FUNCTION support_ticket_clock_40()")
    op.drop_index("ix_ticket_assignee_status", table_name="support_tickets")
    op.drop_constraint("fk_ticket_assignee", "support_tickets", type_="foreignkey")
    op.drop_column("support_tickets", "assigned_support_employee_id")
    for t, a, b in reversed(RENAMES):
        op.alter_column(t, b, new_column_name=a)
    op.add_column("user_addresses", sa.Column("delivery_notes", sa.String(300)))
    op.add_column("support_tickets", sa.Column("booking_id", sa.BigInteger()))
    op.add_column("support_tickets", sa.Column("external_reference", sa.String(100)))
    op.add_column(
        "support_tickets", sa.Column("sla_due_at", sa.DateTime(timezone=True))
    )
    op.create_check_constraint(
        "ck_ticket_due", "support_tickets", "sla_due_at >= created_at"
    )
    op.create_foreign_key(
        "fk_ticket_owned_booking",
        "support_tickets",
        "service_bookings",
        ["booking_id", "user_id"],
        ["booking_id", "user_id"],
    )
    op.execute(
        """CREATE OR REPLACE FUNCTION sync_ticket_update() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN UPDATE support_tickets SET status=NEW.status,updated_at=clock_timestamp() WHERE ticket_id=NEW.ticket_id; RETURN NEW; END; $$"""
    )
