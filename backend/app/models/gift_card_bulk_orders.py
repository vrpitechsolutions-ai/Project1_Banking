
from datetime import datetime

from sqlalchemy import (
    BigInteger,
    String,
    Boolean,
    DateTime,
    ForeignKey,
    Identity,
    Integer,
    Numeric,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class GiftCardBulkOrder(Base):

    __tablename__ = "gift_card_bulk_orders"

    bulk_order_id: Mapped[int] = mapped_column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    customer_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("customers.customer_id"),
        nullable=False
    )

    company_name: Mapped[str] = mapped_column(
        String(150),
        nullable=False
    )

    contact_person: Mapped[str] = mapped_column(
        String(150),
        nullable=False
    )

    contact_email: Mapped[str] = mapped_column(
        String(150),
        nullable=False
    )

    contact_mobile: Mapped[str] = mapped_column(
        String(15),
        nullable=False
    )

    expected_quantity: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )

    branding_required: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        server_default=text("false")
    )

    gst_invoice_required: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        server_default=text("true")
    )

    additional_rebate: Mapped[float | None] = mapped_column(
        Numeric(5, 2),
        nullable=True
    )

    estimated_total_amount: Mapped[float | None] = mapped_column(
        Numeric(12, 2),
        nullable=True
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
 