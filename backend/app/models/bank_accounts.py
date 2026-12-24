from sqlalchemy.orm import relationship
from datetime import datetime
from decimal import Decimal

from sqlalchemy import (
    BigInteger,
    String,
    CHAR,
    Numeric,
    Boolean,
    DateTime,
    Identity,
    ForeignKey,
    CheckConstraint,
    Index,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class BankAccount(Base):

    __tablename__ = "bank_accounts"

    __table_args__ = (
        CheckConstraint(
            "available_balance >= 0",
            name="chk_bank_balance"
        ),
        Index(
            "idx_bank_customer",
            "customer_id"
        ),
    )

    bank_account_id: Mapped[int] = mapped_column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    customer_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey(
            "customers.customer_id",
            name="fk_bank_customer"
        ),
        nullable=False
    )

    bank_name: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    account_type: Mapped[str | None] = mapped_column(
        String(50),
        nullable=True
    )

    account_number_last4: Mapped[str] = mapped_column(
        CHAR(4),
        nullable=False
    )

    ifsc_code: Mapped[str] = mapped_column(
        String(11),
        nullable=False
    )

    branch_name: Mapped[str | None] = mapped_column(
        String(150),
        nullable=True
    )

    upi_id: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True
    )

    available_balance: Mapped[Decimal] = mapped_column(
        Numeric(15, 2),
        nullable=False,
        server_default=text("0")
    )

    daily_transfer_limit: Mapped[Decimal | None] = mapped_column(
        Numeric(15, 2),
        nullable=True
    )

    is_primary: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        server_default=text("false")
    )

    account_status: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        server_default=text("'ACTIVE'")
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )

    customer = relationship(
        "Customer",
        back_populates="bank_accounts"
    )

    payment_transactions = relationship(
        "PaymentTransaction",
        back_populates="source_bank_account"
    )