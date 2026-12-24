
from datetime import datetime

from sqlalchemy import (
    BigInteger,
    String,
    Boolean,
    DateTime,
    ForeignKey,
    Identity,
    Numeric,
    Integer,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class GiftCardOrder(Base):

    __tablename__ = "gift_card_orders"

    order_id: Mapped[int] = mapped_column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    customer_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("customers.customer_id"),
        nullable=False
    )

    order_number: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        unique=True
    )

    recipient_name: Mapped[str] = mapped_column(
        String(150),
        nullable=False
    )

    recipient_email: Mapped[str] = mapped_column(
        String(150),
        nullable=False
    )

    recipient_mobile: Mapped[str] = mapped_column(
        String(15),
        nullable=False
    )

    occasion: Mapped[str | None] = mapped_column(
        String(50),
        nullable=True
    )

    greeting_message: Mapped[str | None] = mapped_column(
        String(500),
        nullable=True
    )

    personalized_gifting: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        server_default=text("false")
    )

    delivery_type: Mapped[str] = mapped_column(
        String(30),
        nullable=False
    )

    scheduled_delivery_at: Mapped[datetime | None] = mapped_column(
        DateTime,
        nullable=True
    )

    quantity: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        server_default=text("1")
    )

    subtotal: Mapped[float] = mapped_column(
        Numeric(12, 2),
        nullable=False
    )

    brand_discount: Mapped[float] = mapped_column(
        Numeric(12, 2),
        nullable=False,
        server_default=text("0")
    )

    coupon_discount: Mapped[float] = mapped_column(
        Numeric(12, 2),
        nullable=False,
        server_default=text("0")
    )

    convenience_fee: Mapped[float] = mapped_column(
        Numeric(12, 2),
        nullable=False,
        server_default=text("0")
    )

    sms_fee: Mapped[float] = mapped_column(
        Numeric(12, 2),
        nullable=False,
        server_default=text("0")
    )

    total_savings: Mapped[float] = mapped_column(
        Numeric(12, 2),
        nullable=False,
        server_default=text("0")
    )

    net_payable: Mapped[float] = mapped_column(
        Numeric(12, 2),
        nullable=False
    )

    payment_method: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )

    payment_status: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
        server_default=text("'PENDING'")
    )

    order_status: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
        server_default=text("'PENDING'")
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )

    customer = relationship("Customer")

    order_items = relationship(
        "GiftCardOrderItem",
        back_populates="order"
    )
