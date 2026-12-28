
from sqlalchemy import (
    Column,
    BigInteger,
    String,
    Text,
    DateTime,
    ForeignKey,
    Identity,
    text,
    Integer,
    Numeric,
)

from app.db.session import Base


# ==========================================
# Reuse the shared ticket model.
from app.models.profile_support import SupportTicket as SupportTicket


class TicketMessage(Base):
    __tablename__ = "ticket_messages"

    message_id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    ticket_id = Column(
        BigInteger,
        ForeignKey("support_tickets.ticket_id"),
        nullable=False
    )

    sender_user_id = Column(
        BigInteger,
        ForeignKey("users.user_id"),
        nullable=True
    )

    sender_type = Column(
        String(30),
        nullable=False
    )

    message_type = Column(
        String(30),
        nullable=False
    )

    message_content = Column(
        Text,
        nullable=False
    )

    created_at = Column(
        DateTime,
        server_default=text("CURRENT_TIMESTAMP")
    )
# ==========================================
# TABLE 3: TICKET_ASSIGNMENTS
# Tracks support ticket assignment history
# ==========================================

class TicketAssignment(Base):
    __tablename__ = "ticket_assignments"

    assignment_id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    ticket_id = Column(
        BigInteger,
        ForeignKey("support_tickets.ticket_id"),
        nullable=False
    )

    assigned_to_user_id = Column(
        BigInteger,
        ForeignKey("users.user_id"),
        nullable=False
    )

    assigned_by_user_id = Column(
        BigInteger,
        ForeignKey("users.user_id"),
        nullable=True
    )

    assignment_status = Column(
        String(30),
        nullable=False,
        server_default=text("'ASSIGNED'")
    )

    assigned_at = Column(
        DateTime,
        server_default=text("CURRENT_TIMESTAMP")
    )

    unassigned_at = Column(DateTime)

    assignment_notes = Column(Text)

    # ==========================================
# TABLE 4: TICKET_ESCALATIONS
# Tracks ticket escalation details
# ==========================================

class TicketEscalation(Base):
    __tablename__ = "ticket_escalations"

    escalation_id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    ticket_id = Column(
        BigInteger,
        ForeignKey("support_tickets.ticket_id"),
        nullable=False
    )

    escalated_by_user_id = Column(
        BigInteger,
        ForeignKey("users.user_id"),
        nullable=True
    )

    assigned_nodal_officer_id = Column(
        BigInteger,
        ForeignKey("users.user_id"),
        nullable=True
    )

    escalation_level = Column(
        String(30),
        nullable=False
    )

    severity = Column(
        String(20),
        nullable=False
    )

    escalation_reason = Column(
        Text,
        nullable=False
    )

    sla_deadline = Column(DateTime)

    escalation_status = Column(
        String(30),
        nullable=False,
        server_default=text("'OPEN'")
    )

    resolved_at = Column(DateTime)

    resolution_notes = Column(Text)

    created_at = Column(
        DateTime,
        server_default=text("CURRENT_TIMESTAMP")
    )

    # ==========================================
# TABLE 5: TICKET_TRANSACTION_AUDITS
# Stores disputed transaction and switch details
# ==========================================

class TicketTransactionAudit(Base):
    __tablename__ = "ticket_transaction_audits"

    transaction_audit_id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    ticket_id = Column(
        BigInteger,
        ForeignKey("support_tickets.ticket_id"),
        nullable=False
    )

    transaction_reference = Column(
        String(100),
        nullable=True
    )

    disputed_amount = Column(
        Numeric(15, 2),
        nullable=False
    )

    currency = Column(
        String(3),
        nullable=False,
        server_default=text("'INR'")
    )

    npci_switch_rrn = Column(
        String(30),
        nullable=True
    )

    masked_remitter_account = Column(
        String(30),
        nullable=True
    )

    settlement_code = Column(
        String(30),
        nullable=True
    )

    switch_latency_ms = Column(
        Integer,
        nullable=True
    )

    created_at = Column(
        DateTime,
        server_default=text("CURRENT_TIMESTAMP")
    )
# ==========================================
# TABLE 6: TICKET_AUDIT_LOGS
# Maintains history of ticket-related actions
# ==========================================

class TicketAuditLog(Base):
    __tablename__ = "ticket_audit_logs"

    audit_log_id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    ticket_id = Column(
        BigInteger,
        ForeignKey("support_tickets.ticket_id"),
        nullable=False
    )

    performed_by_user_id = Column(
        BigInteger,
        ForeignKey("users.user_id"),
        nullable=True
    )

    action_type = Column(
        String(50),
        nullable=False
    )

    old_value = Column(Text)

    new_value = Column(Text)

    action_description = Column(Text)

    created_at = Column(
        DateTime,
        server_default=text("CURRENT_TIMESTAMP")
    )