
"""Create customer support tables.

Revision ID: c7a91e42d580
Revises: 6493b03c31f2
"""

from alembic import op
import sqlalchemy as sa


revision = "c7a91e42d580"
down_revision = "6493b03c31f2"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "customer_support_categories",
        sa.Column(
            "support_category_id",
            sa.BigInteger(),
            sa.Identity(always=True),
            primary_key=True,
        ),
        sa.Column("complaint_type", sa.String(40), nullable=False, unique=True),
        sa.Column("category_name", sa.String(100), nullable=False),
        sa.Column(
            "is_active",
            sa.Boolean(),
            nullable=False,
            server_default=sa.text("true"),
        ),
    )

    op.create_table(
        "customer_support_tickets",
        sa.Column(
            "ticket_id",
            sa.BigInteger(),
            sa.Identity(always=True),
            primary_key=True,
        ),
        sa.Column(
            "user_id",
            sa.BigInteger(),
            sa.ForeignKey("users.user_id"),
            nullable=False,
        ),
        sa.Column(
            "support_category_id",
            sa.BigInteger(),
            sa.ForeignKey(
                "customer_support_categories.support_category_id"
            ),
            nullable=False,
        ),
        sa.Column(
            "booking_reference_number",
            sa.String(100),
            nullable=True,
        ),
        sa.Column("ticket_subject", sa.String(200), nullable=False),
        sa.Column("issue_description", sa.String(1000), nullable=False),
        sa.Column(
            "ticket_priority",
            sa.String(10),
            nullable=False,
            server_default="MEDIUM",
        ),
        sa.Column(
            "ticket_status",
            sa.String(16),
            nullable=False,
            server_default="OPEN",
        ),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
        sa.CheckConstraint(
            "ticket_priority IN ('LOW','MEDIUM','HIGH','CRITICAL')",
            name="ck_customer_ticket_priority",
        ),
        sa.CheckConstraint(
            "ticket_status IN ('OPEN','IN_PROGRESS','RESOLVED')",
            name="ck_customer_ticket_status",
        ),
    )

    op.create_index(
        "ix_customer_ticket_user_time",
        "customer_support_tickets",
        ["user_id", "created_at"],
    )

    op.create_table(
        "customer_ticket_attachments",
        sa.Column(
            "attachment_id",
            sa.BigInteger(),
            sa.Identity(always=True),
            primary_key=True,
        ),
        sa.Column(
            "ticket_id",
            sa.BigInteger(),
            sa.ForeignKey("customer_support_tickets.ticket_id"),
            nullable=False,
        ),
        sa.Column("uploaded_file_name", sa.String(255), nullable=False),
        sa.Column(
            "stored_file_path",
            sa.String(500),
            nullable=False,
            unique=True,
        ),
        sa.Column("file_type", sa.String(40), nullable=False),
        sa.Column(
            "uploaded_file_size_bytes",
            sa.Integer(),
            nullable=False,
        ),
        sa.Column(
            "file_upload_date_time",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
        sa.CheckConstraint(
            "file_type IN ('image/png','image/jpeg','application/pdf')",
            name="ck_customer_attachment_type",
        ),
        sa.CheckConstraint(
            "uploaded_file_size_bytes BETWEEN 1 AND 10485760",
            name="ck_customer_attachment_size",
        ),
    )

    op.create_index(
        "ix_customer_ticket_attachments_ticket_id",
        "customer_ticket_attachments",
        ["ticket_id"],
    )

    op.create_table(
        "customer_ticket_updates",
        sa.Column(
            "ticket_update_id",
            sa.BigInteger(),
            sa.Identity(always=True),
            primary_key=True,
        ),
        sa.Column(
            "ticket_id",
            sa.BigInteger(),
            sa.ForeignKey("customer_support_tickets.ticket_id"),
            nullable=False,
        ),
        sa.Column(
            "message_sender_user_id",
            sa.BigInteger(),
            sa.ForeignKey("users.user_id"),
            nullable=True,
        ),
        sa.Column("ticket_status", sa.String(16), nullable=False),
        sa.Column("follow_up_message", sa.String(1000), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
        sa.CheckConstraint(
            "ticket_status IN ('OPEN','IN_PROGRESS','RESOLVED')",
            name="ck_customer_update_status",
        ),
    )


def downgrade():
    op.drop_table("customer_ticket_updates")

    op.drop_index(
        "ix_customer_ticket_attachments_ticket_id",
        table_name="customer_ticket_attachments",
    )

    op.drop_table("customer_ticket_attachments")

    op.drop_index(
        "ix_customer_ticket_user_time",
        table_name="customer_support_tickets",
    )

    op.drop_table("customer_support_tickets")
    op.drop_table("customer_support_categories")
