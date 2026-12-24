
from datetime import datetime

from sqlalchemy import (
    BigInteger,
    String,
    DateTime,
    Identity,
    UniqueConstraint,
    CheckConstraint,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class CourierPickupAgent(Base):

    __tablename__ = "courier_pickup_agents"

    __table_args__ = (
        UniqueConstraint(
            "mobile_number",
            name="uq_courier_pickup_agent_mobile"
        ),
        UniqueConstraint(
            "email",
            name="uq_courier_pickup_agent_email"
        ),
        CheckConstraint(
            "agent_status IN ('ACTIVE', 'INACTIVE', 'SUSPENDED')",
            name="chk_courier_pickup_agent_status"
        ),
        CheckConstraint(
            "availability_status IN ('AVAILABLE', 'BUSY', 'OFFLINE')",
            name="chk_courier_pickup_agent_availability"
        ),
    )

    agent_id: Mapped[int] = mapped_column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    agent_name: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    mobile_number: Mapped[str] = mapped_column(
        String(15),
        nullable=False
    )

    email: Mapped[str | None] = mapped_column(
        String(150)
    )

    vehicle_number: Mapped[str | None] = mapped_column(
        String(20)
    )

    agent_status: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
        server_default=text("'ACTIVE'")
    )

    availability_status: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
        server_default=text("'AVAILABLE'")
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
