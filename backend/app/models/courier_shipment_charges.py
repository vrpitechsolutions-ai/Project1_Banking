
from datetime import datetime
from decimal import Decimal

from sqlalchemy import (
    BigInteger,
    Numeric,
    CHAR,
    DateTime,
    Identity,
    ForeignKey,
    CheckConstraint,
    UniqueConstraint,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class CourierShipmentCharge(Base):

    __tablename__ = "courier_shipment_charges"

    __table_args__ = (
        UniqueConstraint(
            "shipment_id",
            name="uq_courier_shipment_charge_shipment"
        ),
        CheckConstraint(
            "base_charge >= 0 AND express_fee >= 0 "
            "AND insurance_charge >= 0 AND gst_amount >= 0 "
            "AND discount_amount >= 0 AND total_amount >= 0",
            name="chk_courier_shipment_charge_amounts"
        ),
    )

    charge_id: Mapped[int] = mapped_column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    shipment_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey(
            "courier_shipments.shipment_id",
            name="fk_courier_shipment_charge_shipment"
        ),
        nullable=False
    )

    base_charge: Mapped[Decimal] = mapped_column(
        Numeric(12, 2),
        nullable=False
    )

    express_fee: Mapped[Decimal] = mapped_column(
        Numeric(12, 2),
        nullable=False,
        server_default=text("0")
    )

    insurance_charge: Mapped[Decimal] = mapped_column(
        Numeric(12, 2),
        nullable=False,
        server_default=text("0")
    )

    gst_amount: Mapped[Decimal] = mapped_column(
        Numeric(12, 2),
        nullable=False,
        server_default=text("0")
    )

    discount_amount: Mapped[Decimal] = mapped_column(
        Numeric(12, 2),
        nullable=False,
        server_default=text("0")
    )

    total_amount: Mapped[Decimal] = mapped_column(
        Numeric(12, 2),
        nullable=False
    )

    currency: Mapped[str] = mapped_column(
        CHAR(3),
        nullable=False,
        server_default=text("'INR'")
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )
