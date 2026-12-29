from datetime import datetime

from sqlalchemy import (
    BigInteger,
    String,
    Boolean,
    DateTime,
    Identity,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class GiftCardBrand(Base):

    __tablename__ = "gift_card_brands"

    brand_id: Mapped[int] = mapped_column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    brand_name: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
        unique=True
    )

    brand_logo_url: Mapped[str | None] = mapped_column(
        String(500)
    )

    description: Mapped[str | None] = mapped_column(
        String(500)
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

    products = relationship(
        "GiftCardProduct",
        back_populates="brand"
    )