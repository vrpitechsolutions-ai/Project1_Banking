
from datetime import datetime

from sqlalchemy import (
    BigInteger,
    String,
    Boolean,
    Text,
    DateTime,
    Identity,
    ForeignKey,
    UniqueConstraint,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class CourierDeliveryDetail(Base):

    __tablename__ = "courier_delivery_details"

    __table_args__ = (
        UniqueConstraint(
            "shipment_id",
            name="uq_courier_delivery_detail_shipment"
        ),
    )

    delivery_detail_id: Mapped[int] = mapped_column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    shipment_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey(
            "courier_shipments.shipment_id",
            name="fk_courier_delivery_detail_shipment"
        ),
        nullable=False
    )

    estimated_delivery_at: Mapped[datetime | None] = mapped_column(
        DateTime
    )

    actual_delivery_at: Mapped[datetime | None] = mapped_column(
        DateTime
    )

    received_by: Mapped[str | None] = mapped_column(
        String(100)
    )

    delivery_otp_verified: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        server_default=text("false")
    )

    proof_of_delivery_url: Mapped[str | None] = mapped_column(
        String(500)
    )

    delivery_remarks: Mapped[str | None] = mapped_column(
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
