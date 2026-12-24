from datetime import datetime
from decimal import Decimal

from sqlalchemy import (
    BigInteger,
    String,
    Numeric,
    CHAR,
    DateTime,
    Identity,
    ForeignKey,
    CheckConstraint,
    Index,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class PaymentTransaction(Base):

    __tablename__ = "payment_transactions"

    __table_args__ = (
        CheckConstraint(
            "amount > 0",
            name="chk_transaction_amount"
        ),
        CheckConstraint(
            "transaction_direction IN ('DEBIT', 'CREDIT')",
            name="chk_transaction_direction"
        ),
        Index(
            "idx_transaction_customer_date",
            "customer_id",
            text("transaction_date DESC")
        ),
        Index(
            "idx_transaction_status",
            "transaction_status"
        ),
    )

    transaction_id: Mapped[int] = mapped_column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    customer_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey(
            "customers.customer_id",
            name="fk_transaction_customer"
        ),
        nullable=False
    )

    source_bank_account_id: Mapped[int | None] = mapped_column(
        BigInteger,
        ForeignKey(
            "bank_accounts.bank_account_id",
            name="fk_transaction_bank"
        )
    )

    source_wallet_id: Mapped[int | None] = mapped_column(
        BigInteger,
        ForeignKey(
            "wallet_accounts.wallet_id",
            name="fk_transaction_wallet"
        )
    )

    beneficiary_id: Mapped[int | None] = mapped_column(
        BigInteger,
        ForeignKey(
            "beneficiaries.beneficiary_id",
            name="fk_transaction_beneficiary"
        )
    )

    transaction_reference: Mapped[str | None] = mapped_column(
        String(100),
        unique=True
    )

    transaction_type: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )

    payment_mode: Mapped[str | None] = mapped_column(
        String(50)
    )

    transaction_direction: Mapped[str] = mapped_column(
        String(10),
        nullable=False
    )

    amount: Mapped[Decimal] = mapped_column(
        Numeric(15, 2),
        nullable=False
    )

    currency: Mapped[str] = mapped_column(
        CHAR(3),
        nullable=False,
        server_default=text("'INR'")
    )

    payee_name: Mapped[str | None] = mapped_column(
        String(150)
    )

    payee_identifier: Mapped[str | None] = mapped_column(
        String(150)
    )

    purpose: Mapped[str | None] = mapped_column(
        String(255)
    )

    transaction_status: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
        server_default=text("'PENDING'")
    )

    transaction_date: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )

    completed_at: Mapped[datetime | None] = mapped_column(
        DateTime
    )

    receipt_url: Mapped[str | None] = mapped_column(
        String(500)
    )

    # Relationships

    customer = relationship(
        "Customer",
        back_populates="payment_transactions"
    )

    source_bank_account = relationship(
        "BankAccount",
        back_populates="payment_transactions"
    )

    source_wallet = relationship(
        "WalletAccount",
        back_populates="payment_transactions"
    )

    beneficiary = relationship(
        "Beneficiary",
        back_populates="payment_transactions"
    )

    authorization = relationship(
        "PaymentAuthorization",
        back_populates="transaction",
        uselist=False
    )

    bill_payment = relationship(
        "BillPayment",
        back_populates="transaction",
        uselist=False
    )