
from datetime import datetime, date, time

from sqlalchemy import (
    BigInteger,
    String,
    Date,
    Time,
    DateTime,
    ForeignKey,
    Identity,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class SupportCallSchedule(Base):

    __tablename__ = "support_call_schedules"

    schedule_id: Mapped[int] = mapped_column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    ticket_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("support_tickets.ticket_id"),
        nullable=False
    )

    customer_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("customers.customer_id"),
        nullable=False
    )

    scheduled_date: Mapped[date] = mapped_column(
        Date,
        nullable=False
    )

    scheduled_time: Mapped[time] = mapped_column(
        Time,
        nullable=False
    )

    preferred_language: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )

    schedule_status: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
        server_default=text("'SCHEDULED'")
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )

    ticket = relationship("SupportTicket")
    customer = relationship("Customer")
