
from datetime import datetime

from sqlalchemy import (
    BigInteger,
    String,
    DateTime,
    ForeignKey,
    Identity,
    Text,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class SupportEscalation(Base):

    __tablename__ = "support_escalations"

    escalation_id: Mapped[int] = mapped_column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    ticket_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("support_tickets.ticket_id"),
        nullable=False
    )

    escalated_by_agent_id: Mapped[int | None] = mapped_column(
        BigInteger,
        ForeignKey("support_agents.agent_id"),
        nullable=True
    )

    assigned_agent_id: Mapped[int | None] = mapped_column(
        BigInteger,
        ForeignKey("support_agents.agent_id"),
        nullable=True
    )

    escalation_reason: Mapped[str] = mapped_column(
        Text,
        nullable=False
    )

    escalation_level: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
        server_default=text("'LEVEL_1'")
    )

    escalation_status: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
        server_default=text("'PENDING'")
    )

    escalated_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )

    resolved_at: Mapped[datetime | None] = mapped_column(
        DateTime,
        nullable=True
    )

    ticket = relationship("SupportTicket")

    escalated_by_agent = relationship(
        "SupportAgent",
        foreign_keys=[escalated_by_agent_id]
    )

    assigned_agent = relationship(
        "SupportAgent",
        foreign_keys=[assigned_agent_id]
    )
