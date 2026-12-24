
from datetime import datetime

from sqlalchemy import (
    BigInteger,
    String,
    DateTime,
    Identity,
    ForeignKey,
    UniqueConstraint,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class CourierDeliveryAddress(Base):

    __tablename__ = "courier_delivery_addresses"

    __table_args__ = (
        UniqueConstraint(
            "shipment_id",
            name="uq_courier_delivery_address_shipment"
        ),
    )

    delivery_address_id: Mapped[int] = mapped_column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    shipment_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey(
            "courier_shipments.shipment_id",
            name="fk_courier_delivery_address_shipment"
        ),
        nullable=False
    )

    recipient_name: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    recipient_phone: Mapped[str] = mapped_column(
        String(15),
        nullable=False
    )

    address_line: Mapped[str] = mapped_column(
        String(255),
        nullable=False
    )

    city: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    state: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    pincode: Mapped[str] = mapped_column(
        String(10),
        nullable=False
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
