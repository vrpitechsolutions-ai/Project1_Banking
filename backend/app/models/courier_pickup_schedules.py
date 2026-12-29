
from datetime import datetime, date, time

from sqlalchemy import (
    BigInteger,
    String,
    Date,
    Time,
    DateTime,
    Identity,
    ForeignKey,
    CheckConstraint,
    Index,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class CourierPickupSchedule(Base):

    __tablename__ = "courier_pickup_schedules"

    __table_args__ = (
        CheckConstraint(
            "time_window_end > time_window_start",
            name="chk_courier_pickup_time_window"
        ),
        CheckConstraint(
            "pickup_status IN "
            "('SCHEDULED', 'RESCHEDULED', 'COMPLETED', 'CANCELLED')",
            name="chk_courier_pickup_status"
        ),
        Index(
            "idx_courier_pickup_schedule_shipment",
            "shipment_id"
        ),
        Index(
            "idx_courier_pickup_schedule_date",
            "pickup_date"
        ),
    )

    schedule_id: Mapped[int] = mapped_column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    shipment_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey(
            "courier_shipments.shipment_id",
            name="fk_courier_pickup_schedule_shipment"
        ),
        nullable=False
    )

    pickup_date: Mapped[date] = mapped_column(
        Date,
        nullable=False
    )

    time_window_start: Mapped[time] = mapped_column(
        Time,
        nullable=False
    )

    time_window_end: Mapped[time] = mapped_column(
        Time,
        nullable=False
    )

    pickup_status: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
        server_default=text("'SCHEDULED'")
    )

    rescheduled_at: Mapped[datetime | None] = mapped_column(
        DateTime
    )

    cancellation_reason: Mapped[str | None] = mapped_column(
        String(255)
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
