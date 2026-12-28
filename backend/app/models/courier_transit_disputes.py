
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


class CourierTransitDispute(Base):

    __tablename__ = "courier_transit_disputes"

    __table_args__ = (
        CheckConstraint(
            "dispute_status IN "
            "('OPEN', 'UNDER_REVIEW', 'RESOLVED', 'REJECTED', 'CLOSED')",
            name="chk_courier_dispute_status"
        ),
        Index(
            "idx_courier_dispute_shipment",
            "shipment_id"
        ),
        Index(
            "idx_courier_dispute_customer",
            "customer_id"
        ),
    )

    dispute_id: Mapped[int] = mapped_column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    shipment_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey(
            "courier_shipments.shipment_id",
            name="fk_courier_dispute_shipment"
        ),
        nullable=False
    )

    customer_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey(
            "customers.customer_id",
            name="fk_courier_dispute_customer"
        ),
        nullable=False
    )

    dispute_type: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )

    dispute_description: Mapped[str] = mapped_column(
        Text,
        nullable=False
    )

    dispute_status: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
        server_default=text("'OPEN'")
    )

    resolution_notes: Mapped[str | None] = mapped_column(
        Text
    )

    resolved_at: Mapped[datetime | None] = mapped_column(
        DateTime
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
