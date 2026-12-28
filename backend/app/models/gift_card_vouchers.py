
from datetime import datetime
from decimal import Decimal

from sqlalchemy import (
    BigInteger,
    String,
    Boolean,
    DateTime,
    ForeignKey,
    Identity,
    Numeric,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class GiftCardVoucher(Base):

    __tablename__ = "gift_card_vouchers"

    voucher_id: Mapped[int] = mapped_column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    order_item_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("gift_card_order_items.order_item_id"),
        nullable=False
    )

    # Encrypted voucher code; original value can be recovered
    voucher_code_encrypted: Mapped[str] = mapped_column(
        String(500),
        nullable=False
    )

    # HMAC hash for secure lookup and duplicate detection
    voucher_code_hash: Mapped[str] = mapped_column(
        String(64),
        nullable=False,
        unique=True
    )

    # Encrypted PIN; original value can be recovered
    security_pin_encrypted: Mapped[str | None] = mapped_column(
        String(500),
        nullable=True
    )

    voucher_value: Mapped[Decimal] = mapped_column(
        Numeric(12, 2),
        nullable=False
    )

    issued_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )

    valid_until: Mapped[datetime | None] = mapped_column(
        DateTime,
        nullable=True
    )

    voucher_status: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
        server_default=text("'ACTIVE'")
    )

    is_revealed: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        server_default=text("false")
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )

    order_item = relationship("GiftCardOrderItem")
