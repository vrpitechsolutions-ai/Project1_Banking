
from datetime import datetime

from sqlalchemy import (
    BigInteger,
    String,
    Text,
    DateTime,
    Identity,
    ForeignKey,
    CheckConstraint,
    Index,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class CourierPickupAssignment(Base):

    __tablename__ = "courier_pickup_assignments"

    __table_args__ = (
        CheckConstraint(
            "assignment_status IN "
            "('ASSIGNED', 'ACCEPTED', 'PICKED_UP', "
            "'COMPLETED', 'CANCELLED')",
            name="chk_courier_assignment_status"
        ),
        Index(
            "idx_courier_assignment_shipment",
            "shipment_id"
        ),
        Index(
            "idx_courier_assignment_agent",
            "agent_id"
        ),
    )

    assignment_id: Mapped[int] = mapped_column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    shipment_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey(
            "courier_shipments.shipment_id",
            name="fk_courier_assignment_shipment"
        ),
        nullable=False
    )

    agent_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey(
            "courier_pickup_agents.agent_id",
            name="fk_courier_assignment_agent"
        ),
        nullable=False
    )

    assigned_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )

    assignment_status: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
        server_default=text("'ASSIGNED'")
    )

    pickup_completed_at: Mapped[datetime | None] = mapped_column(
        DateTime
    )

    remarks: Mapped[str | None] = mapped_column(
        Text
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
