
from datetime import datetime

from sqlalchemy import (
    BigInteger,
    String,
    DateTime,
    ForeignKey,
    Identity,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class GiftCardDelivery(Base):

    __tablename__ = "gift_card_deliveries"

    delivery_id: Mapped[int] = mapped_column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    order_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("gift_card_orders.order_id"),
        nullable=False
    )

    delivery_method: Mapped[str] = mapped_column(
        String(30),
        nullable=False
    )

    recipient_email: Mapped[str | None] = mapped_column(
        String(150),
        nullable=True
    )

    recipient_mobile: Mapped[str | None] = mapped_column(
        String(15),
        nullable=True
    )

    scheduled_delivery_at: Mapped[datetime | None] = mapped_column(
        DateTime,
        nullable=True
    )

    email_delivery_status: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
        server_default=text("'PENDING'")
    )

    sms_delivery_status: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
        server_default=text("'PENDING'")
    )

    delivered_at: Mapped[datetime | None] = mapped_column(
        DateTime,
        nullable=True
    )

    retry_count: Mapped[int] = mapped_column(
        BigInteger,
        nullable=False,
        server_default=text("0")
    )

    last_error_message: Mapped[str | None] = mapped_column(
        String(500),
        nullable=True
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )

    order = relationship("GiftCardOrder")
