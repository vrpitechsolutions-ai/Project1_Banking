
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


class CourierEwayBillLog(Base):

    __tablename__ = "courier_eway_bill_logs"

    __table_args__ = (
        CheckConstraint(
            "verification_status IN "
            "('PENDING', 'VERIFIED', 'REJECTED', 'EXPIRED')",
            name="chk_courier_eway_verification_status"
        ),
        Index(
            "idx_courier_eway_shipment",
            "shipment_id"
        ),
    )

    eway_log_id: Mapped[int] = mapped_column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    shipment_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey(
            "courier_shipments.shipment_id",
            name="fk_courier_eway_shipment"
        ),
        nullable=False
    )

    eway_bill_number: Mapped[str | None] = mapped_column(
        String(50)
    )

    eway_bill_date: Mapped[datetime | None] = mapped_column(
        DateTime
    )

    valid_until: Mapped[datetime | None] = mapped_column(
        DateTime
    )

    document_url: Mapped[str | None] = mapped_column(
        String(500)
    )

    verification_status: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
        server_default=text("'PENDING'")
    )

    response_message: Mapped[str | None] = mapped_column(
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
