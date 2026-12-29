
import sqlalchemy as sa
from sqlalchemy.orm import synonym
from app.models.customer import Customer as Customer
from app.db.session import Base
from app.models.dashboard import ServiceBooking

# Retain the existing booking index shared with the referral module.
sa.Index(
    "ux_booking_owner", ServiceBooking.booking_id, ServiceBooking.user_id, unique=True
)


def pk():
    return sa.Column(sa.BigInteger, sa.Identity(always=True), primary_key=True)


def required(length):
    return sa.Column(sa.String(length), nullable=False)


def timestamp():
    return sa.Column(
        sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()
    )


def user():
    return sa.Column(sa.BigInteger, sa.ForeignKey("users.user_id"), nullable=False)


class UserAddress(Base):
    __tablename__ = "user_addresses"
    address_id = pk()
    user_id = user()
    address_type = required(80)
    receiver_name = required(100)
    receiver_mobile_number = required(20)
    house_and_building_number = required(200)
    area_name = sa.Column(sa.String(200))
    landmark = sa.Column(sa.String(150))
    city = required(100)
    state = required(100)
    pin_code = required(6)
    is_default_address = sa.Column(
        sa.Boolean, nullable=False, server_default=sa.text("false")
    )
    created_at = timestamp()
    updated_at = sa.Column(
        sa.DateTime(timezone=True),
        nullable=False,
        server_default=sa.func.now(),
        onupdate=sa.func.now(),
    )
    __table_args__ = (
        sa.CheckConstraint("pin_code ~ '^[1-9][0-9]{5}$'", name="ck_address_india_pin"),
        sa.Index("ix_address_user", "user_id"),
        sa.Index(
            "ux_default_address",
            "user_id",
            unique=True,
            postgresql_where=sa.text("is_default_address"),
        ),
    )


class SupportCategory(Base):
    __tablename__ = "support_categories"
    support_category_id = pk()
    complaint_type = sa.Column(sa.String(40), nullable=False, unique=True)
    category_name = required(100)
    is_active = sa.Column(sa.Boolean, nullable=False, server_default=sa.text("true"))


class SupportTicket(Base):
    __tablename__ = "support_tickets"
    ticket_id = pk()
    user_id = user()
    support_category_id = sa.Column(
        sa.BigInteger,
        sa.ForeignKey("support_categories.support_category_id"),
        nullable=False,
    )
    # Existing tickets may have no matching customer row or external ticket number.
    ticket_number = sa.Column(sa.String(30), unique=True)
    customer_id = sa.Column(sa.BigInteger, sa.ForeignKey("customers.customer_id"))
    category = sa.Column(sa.String(50))
    source_channel = sa.Column(sa.String(30))
    sla_deadline = sa.Column(sa.DateTime)
    resolved_at = sa.Column(sa.DateTime)
    agent_id = sa.Column(
        sa.BigInteger,
        sa.ForeignKey("support_agents.agent_id"),
        nullable=True,
    )
    resolution_summary = sa.Column(sa.String(1000))
    closed_at = sa.Column(sa.DateTime)

    customer = sa.orm.relationship("Customer")
    agent = sa.orm.relationship("SupportAgent")
    subject = synonym("ticket_subject")
    description = synonym("issue_description")
    priority = synonym("ticket_priority")
    status = synonym("ticket_status")
    assigned_to_user_id = synonym("assigned_support_employee_id")
    ticket_subject = required(200)
    issue_description = required(1000)
    ticket_priority = sa.Column(sa.String(10), nullable=False, server_default="MEDIUM")
    ticket_status = sa.Column(sa.String(16), nullable=False, server_default="OPEN")
    created_at = timestamp()
    updated_at = sa.Column(
        sa.DateTime(timezone=True),
        nullable=False,
        server_default=sa.func.now(),
        server_onupdate=sa.FetchedValue(),
    )
    assigned_support_employee_id = sa.Column(
        sa.BigInteger, sa.ForeignKey("users.user_id"), nullable=True
    )
    __table_args__ = (
        sa.Index(
            "ix_ticket_assignee_status", "assigned_support_employee_id", "ticket_status"
        ),
        sa.CheckConstraint(
            "ticket_priority IN ('LOW','MEDIUM','HIGH')", name="ck_ticket_priority"
        ),
        sa.CheckConstraint(
            "ticket_status IN ('OPEN','IN_PROGRESS','RESOLVED')",
            name="ck_ticket_status",
        ),
        sa.CheckConstraint(
            "btrim(ticket_subject) <> '' AND btrim(issue_description) <> ''",
            name="ck_ticket_text",
        ),
        sa.Index("ix_ticket_user_time", "user_id", "created_at"),
    )


class TicketAttachment(Base):
    __tablename__ = "ticket_attachments"
    attachment_id = pk()
    ticket_id = sa.Column(
        sa.BigInteger,
        sa.ForeignKey("support_tickets.ticket_id"),
        nullable=False,
        index=True,
    )
    uploaded_file_name = required(255)
    stored_file_path = sa.Column(sa.String(500), nullable=False, unique=True)
    file_type = required(40)
    uploaded_file_size_bytes = sa.Column(sa.Integer, nullable=False)
    file_upload_date_time = timestamp()
    __table_args__ = (
        sa.CheckConstraint(
            "file_type IN ('image/png','image/jpeg','application/pdf')",
            name="ck_attachment_type",
        ),
        sa.CheckConstraint(
            "uploaded_file_size_bytes BETWEEN 1 AND 10485760", name="ck_attachment_size"
        ),
    )


class TicketUpdate(Base):
    __tablename__ = "ticket_updates"
    ticket_update_id = pk()
    ticket_id = sa.Column(
        sa.BigInteger, sa.ForeignKey("support_tickets.ticket_id"), nullable=False
    )
    message_sender_user_id = sa.Column(sa.BigInteger, sa.ForeignKey("users.user_id"))
    ticket_status = required(16)
    follow_up_message = required(1000)
    created_at = timestamp()
    __table_args__ = (
        sa.CheckConstraint(
            "ticket_status IN ('OPEN','IN_PROGRESS','RESOLVED')",
            name="ck_update_status",
        ),
        sa.CheckConstraint(
            "btrim(follow_up_message) <> ''", name="ck_follow_up_message"
        ),
        sa.Index("ix_update_ticket_id", "ticket_id", "ticket_update_id"),
    )
