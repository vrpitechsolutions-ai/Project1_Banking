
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


class GiftCardDiscount(Base):

    __tablename__ = "gift_card_discounts"

    discount_id: Mapped[int] = mapped_column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    brand_id: Mapped[int | None] = mapped_column(
        BigInteger,
        ForeignKey("gift_card_brands.brand_id"),
        nullable=True
    )

    product_id: Mapped[int | None] = mapped_column(
        BigInteger,
        ForeignKey("gift_card_products.product_id"),
        nullable=True
    )

    discount_name: Mapped[str] = mapped_column(
        String(150),
        nullable=False
    )

    discount_type: Mapped[str] = mapped_column(
        String(30),
        nullable=False
    )

    discount_value: Mapped[Decimal] = mapped_column(
        Numeric(12, 2),
        nullable=False
    )

    minimum_purchase_amount: Mapped[Decimal | None] = mapped_column(
        Numeric(12, 2),
        nullable=True
    )

    maximum_discount_amount: Mapped[Decimal | None] = mapped_column(
        Numeric(12, 2),
        nullable=True
    )

    coupon_code: Mapped[str | None] = mapped_column(
        String(50),
        unique=True,
        nullable=True
    )

    valid_from: Mapped[datetime | None] = mapped_column(
        DateTime,
        nullable=True
    )

    valid_until: Mapped[datetime | None] = mapped_column(
        DateTime,
        nullable=True
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        server_default=text("true")
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )

    brand = relationship("GiftCardBrand")

    product = relationship("GiftCardProduct")
