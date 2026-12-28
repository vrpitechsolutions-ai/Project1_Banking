
from datetime import datetime

from sqlalchemy import (
    BigInteger,
    String,
    Integer,
    DateTime,
    Identity,
    ForeignKey,
    CheckConstraint,
    Index,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class CourierHandoverOTP(Base):

    __tablename__ = "courier_handover_otps"

    __table_args__ = (
        CheckConstraint(
            "attempt_count >= 0",
            name="chk_courier_otp_attempt_count"
        ),
        CheckConstraint(
            "otp_status IN ('PENDING', 'VERIFIED', 'EXPIRED', 'FAILED')",
            name="chk_courier_otp_status"
        ),
        Index(
            "idx_courier_handover_otp_shipment",
            "shipment_id"
        ),
        Index(
            "idx_courier_handover_otp_assignment",
            "assignment_id"
        ),
    )

    handover_otp_id: Mapped[int] = mapped_column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    shipment_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey(
            "courier_shipments.shipment_id",
            name="fk_courier_handover_otp_shipment"
        ),
        nullable=False
    )

    assignment_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey(
            "courier_pickup_assignments.assignment_id",
            name="fk_courier_handover_otp_assignment"
        ),
        nullable=False
    )

    otp_hash: Mapped[str] = mapped_column(
        String(255),
        nullable=False
    )

    expires_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False
    )

    verified_at: Mapped[datetime | None] = mapped_column(
        DateTime
    )

    attempt_count: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        server_default=text("0")
    )

    otp_status: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
        server_default=text("'PENDING'")
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )

