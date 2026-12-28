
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


class CourierTrackingEvent(Base):

    __tablename__ = "courier_tracking_events"

    __table_args__ = (
        CheckConstraint(
            "tracking_status IN "
            "('BOOKED', 'PICKED_UP', 'IN_TRANSIT', "
            "'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED')",
            name="chk_courier_tracking_status"
        ),
        Index(
            "idx_courier_tracking_shipment_time",
            "shipment_id",
            text("event_timestamp DESC")
        ),
    )

    tracking_event_id: Mapped[int] = mapped_column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    shipment_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey(
            "courier_shipments.shipment_id",
            name="fk_courier_tracking_shipment"
        ),
        nullable=False
    )

    tracking_status: Mapped[str] = mapped_column(
        String(30),
        nullable=False
    )

    location: Mapped[str | None] = mapped_column(
        String(255)
    )

    description: Mapped[str | None] = mapped_column(
        Text
    )

    event_timestamp: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )

    updated_by: Mapped[str | None] = mapped_column(
        String(100)
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )
