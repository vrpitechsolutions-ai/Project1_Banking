
from datetime import datetime
from decimal import Decimal

from sqlalchemy import (
    BigInteger,
    
    Numeric,String,
    Boolean,
    DateTime,
    Identity,
    ForeignKey,
    CheckConstraint,
    Index,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class CourierPackage(Base):

    __tablename__ = "courier_packages"

    __table_args__ = (
        CheckConstraint(
            "weight_kg > 0",
            name="chk_courier_package_weight"
        ),
        CheckConstraint(
            "length_cm > 0 AND width_cm > 0 AND height_cm > 0",
            name="chk_courier_package_dimensions"
        ),
        CheckConstraint(
            "declared_value >= 0",
            name="chk_courier_package_declared_value"
        ),
        Index(
            "idx_courier_package_shipment",
            "shipment_id"
        ),
    )

    package_id: Mapped[int] = mapped_column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    shipment_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey(
            "courier_shipments.shipment_id",
            name="fk_courier_package_shipment"
        ),
        nullable=False
    )

    package_category: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )

    weight_kg: Mapped[Decimal] = mapped_column(
        Numeric(10, 2),
        nullable=False
    )

    length_cm: Mapped[Decimal] = mapped_column(
        Numeric(10, 2),
        nullable=False
    )

    width_cm: Mapped[Decimal] = mapped_column(
        Numeric(10, 2),
        nullable=False
    )

    height_cm: Mapped[Decimal] = mapped_column(
        Numeric(10, 2),
        nullable=False
    )

    declared_value: Mapped[Decimal] = mapped_column(
        Numeric(12, 2),
        nullable=False
    )

    is_insured: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        server_default=text("false")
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
