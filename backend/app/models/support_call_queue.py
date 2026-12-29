
from datetime import datetime

from sqlalchemy import (
    BigInteger,
    String,
    Integer,
    DateTime,
    ForeignKey,
    Identity,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class SupportCallQueue(Base):

    __tablename__ = "support_call_queue"

    queue_id: Mapped[int] = mapped_column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    call_request_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("support_call_requests.call_request_id"),
        nullable=False
    )

    customer_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("customers.customer_id"),
        nullable=False
    )

    agent_id: Mapped[int | None] = mapped_column(
        BigInteger,
        ForeignKey("support_agents.agent_id"),
        nullable=True
    )

    queue_position: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )

    estimated_wait_minutes: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True
    )

    connection_status: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
        server_default=text("'WAITING'")
    )

    joined_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )

    connected_at: Mapped[datetime | None] = mapped_column(
        DateTime,
        nullable=True
    )

    completed_at: Mapped[datetime | None] = mapped_column(
        DateTime,
        nullable=True
    )

    call_request = relationship("SupportCallRequest")
    customer = relationship("Customer")
    agent = relationship("SupportAgent")
