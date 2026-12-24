
from datetime import datetime
from decimal import Decimal

from sqlalchemy import (
    BigInteger,
    String,
    DateTime,
    ForeignKey,
    Identity,
    Numeric,
    Integer,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class GiftCardOrderItem(Base):

    __tablename__ = "gift_card_order_items"

    order_item_id: Mapped[int] = mapped_column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    order_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("gift_card_orders.order_id"),
        nullable=False
    )

    product_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("gift_card_products.product_id"),
        nullable=False
    )

    denomination_id: Mapped[int | None] = mapped_column(
        BigInteger,
        ForeignKey("gift_card_denominations.denomination_id"),
        nullable=True
    )

    denomination_amount: Mapped[Decimal] = mapped_column(
        Numeric(12, 2),
        nullable=False
    )

    quantity: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        server_default=text("1")
    )

    unit_price: Mapped[Decimal] = mapped_column(
        Numeric(12, 2),
        nullable=False
    )

    total_price: Mapped[Decimal] = mapped_column(
        Numeric(12, 2),
        nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )

    order = relationship(
        "GiftCardOrder",
        back_populates="order_items"
    )

    product = relationship("GiftCardProduct")
    
    denomination = relationship("GiftCardDenomination")
