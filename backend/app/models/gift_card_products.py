
from datetime import datetime

from sqlalchemy import (
    BigInteger,
    String,
    Boolean,
    DateTime,
    ForeignKey,
    Identity,
    Float,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class GiftCardProduct(Base):

    __tablename__ = "gift_card_products"

    product_id: Mapped[int] = mapped_column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    brand_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("gift_card_brands.brand_id"),
        nullable=False
    )

    product_name: Mapped[str] = mapped_column(
        String(150),
        nullable=False
    )

    description: Mapped[str | None] = mapped_column(
        String(500),
        nullable=True
    )

    category: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )

    voucher_type: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )

    rating: Mapped[float | None] = mapped_column(
        Float,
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

    brand = relationship(
        "GiftCardBrand",
        back_populates="products"
    )

    denominations = relationship(
        "GiftCardDenomination",
        back_populates="product"
    )
