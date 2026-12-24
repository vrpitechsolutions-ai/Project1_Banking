from sqlalchemy.orm import relationship
from datetime import datetime

from sqlalchemy import (
    BigInteger,
    String,
    CHAR,
    Boolean,
    DateTime,
    Identity,
    ForeignKey,
    Index,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class Beneficiary(Base):

    __tablename__ = "beneficiaries"

    __table_args__ = (
        Index(
            "idx_beneficiary_customer",
            "customer_id"
        ),
    )

    beneficiary_id: Mapped[int] = mapped_column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    customer_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey(
            "customers.customer_id",
            name="fk_beneficiary_customer"
        ),
        nullable=False
    )

    beneficiary_name: Mapped[str] = mapped_column(
        String(150),
        nullable=False
    )

    upi_id: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True
    )

    mobile_number: Mapped[str | None] = mapped_column(
        String(15),
        nullable=True
    )

    bank_name: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True
    )

    account_number_last4: Mapped[str | None] = mapped_column(
        CHAR(4),
        nullable=True
    )

    ifsc_code: Mapped[str | None] = mapped_column(
        String(11),
        nullable=True
    )

    beneficiary_type: Mapped[str | None] = mapped_column(
        String(30),
        nullable=True
    )

    is_favorite: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        server_default=text("false")
    )

    beneficiary_status: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        server_default=text("'ACTIVE'")
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )

    # Relationships

    customer = relationship(
        "Customer",
        back_populates="beneficiaries"
    )

    payment_transactions = relationship(
        "PaymentTransaction",
        back_populates="beneficiary"
    )