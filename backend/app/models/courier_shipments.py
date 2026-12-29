
from datetime import datetime

from sqlalchemy import (
    BigInteger,
    String,
    DateTime,
    Identity,
    ForeignKey,
    CheckConstraint,
    UniqueConstraint,
    Index,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class CourierShipment(Base):

    __tablename__ = "courier_shipments"

    __table_args__ = (
        CheckConstraint(
            "shipment_type IN ('STANDARD', 'EXPRESS')",
            name="chk_courier_shipment_type"
        ),
        CheckConstraint(
            "shipment_status IN "
            "('BOOKED', 'PICKED_UP', 'IN_TRANSIT', "
            "'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED')",
            name="chk_courier_shipment_status"
        ),
        UniqueConstraint(
            "awb_number",
            name="uq_courier_shipment_awb"
        ),
        Index(
            "idx_courier_shipment_customer",
            "customer_id"
        ),
        Index(
            "idx_courier_shipment_status",
            "shipment_status"
        ),
    )

    shipment_id: Mapped[int] = mapped_column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    customer_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey(
            "customers.customer_id",
            name="fk_courier_shipment_customer"
        ),
        nullable=False
    )

    awb_number: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )

    shipment_type: Mapped[str] = mapped_column(
        String(30),
        nullable=False
    )

    shipment_status: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
        server_default=text("'BOOKED'")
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
