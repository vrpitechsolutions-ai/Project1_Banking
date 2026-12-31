
import sqlalchemy as sa
from app.db.session import Base


def pk():
    return sa.Column(
        sa.BigInteger,
        sa.Identity(always=True),
        primary_key=True,
    )


def timestamp():
    return sa.Column(
        sa.DateTime(timezone=True),
        nullable=False,
        server_default=sa.func.now(),
    )


class CustomerSupportCategory(Base):
    __tablename__ = "customer_support_categories"

    support_category_id = pk()
    complaint_type = sa.Column(sa.String(40), nullable=False, unique=True)
    category_name = sa.Column(sa.String(100), nullable=False)
    is_active = sa.Column(
        sa.Boolean, nullable=False, server_default=sa.text("true")
    )


class CustomerSupportTicket(Base):
    __tablename__ = "customer_support_tickets"

    ticket_id = pk()
    user_id = sa.Column(
        sa.BigInteger,
        sa.ForeignKey("users.user_id"),
        nullable=False,
    )
    support_category_id = sa.Column(
        sa.BigInteger,
        sa.ForeignKey(
            "customer_support_categories.support_category_id"
        ),
        nullable=False,
    )

    # Optional booking reference
    booking_reference_number = sa.Column(
        sa.String(100),
        nullable=True,
    )

    ticket_subject = sa.Column(sa.String(200), nullable=False)
    issue_description = sa.Column(sa.String(1000), nullable=False)

    ticket_priority = sa.Column(
        sa.String(10), nullable=False, server_default="MEDIUM"
    )
    ticket_status = sa.Column(
        sa.String(16), nullable=False, server_default="OPEN"
    )

    created_at = timestamp()
    updated_at = sa.Column(
        sa.DateTime(timezone=True),
        nullable=False,
        server_default=sa.func.now(),
        onupdate=sa.func.now(),
    )

    __table_args__ = (
        sa.CheckConstraint(
            "ticket_priority IN ('LOW','MEDIUM','HIGH','CRITICAL')",
            name="ck_customer_ticket_priority",
        ),
        sa.CheckConstraint(
            "ticket_status IN ('OPEN','IN_PROGRESS','RESOLVED')",
            name="ck_customer_ticket_status",
        ),
        sa.Index(
            "ix_customer_ticket_user_time", "user_id", "created_at"
        ),
    )


class CustomerTicketAttachment(Base):
    __tablename__ = "customer_ticket_attachments"

    attachment_id = pk()
    ticket_id = sa.Column(
        sa.BigInteger,
        sa.ForeignKey("customer_support_tickets.ticket_id"),
        nullable=False,
        index=True,
    )
    uploaded_file_name = sa.Column(sa.String(255), nullable=False)
    stored_file_path = sa.Column(
        sa.String(500), nullable=False, unique=True
    )
    file_type = sa.Column(sa.String(40), nullable=False)
    uploaded_file_size_bytes = sa.Column(sa.Integer, nullable=False)
    file_upload_date_time = timestamp()

    __table_args__ = (
        sa.CheckConstraint(
            "file_type IN ('image/png','image/jpeg','application/pdf')",
            name="ck_customer_attachment_type",
        ),
        sa.CheckConstraint(
            "uploaded_file_size_bytes BETWEEN 1 AND 10485760",
            name="ck_customer_attachment_size",
        ),
    )


class CustomerTicketUpdate(Base):
    __tablename__ = "customer_ticket_updates"

    ticket_update_id = pk()
    ticket_id = sa.Column(
        sa.BigInteger,
        sa.ForeignKey("customer_support_tickets.ticket_id"),
        nullable=False,
    )
    message_sender_user_id = sa.Column(
        sa.BigInteger,
        sa.ForeignKey("users.user_id"),
        nullable=True,
    )
    ticket_status = sa.Column(sa.String(16), nullable=False)
    follow_up_message = sa.Column(sa.String(1000), nullable=False)
    created_at = timestamp()

    __table_args__ = (
        sa.CheckConstraint(
            "ticket_status IN ('OPEN','IN_PROGRESS','RESOLVED')",
            name="ck_customer_update_status",
        ),
    )
