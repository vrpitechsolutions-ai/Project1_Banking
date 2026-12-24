
from datetime import datetime
from decimal import Decimal

from sqlalchemy import (
    BigInteger,
    Boolean,
    DateTime,
    ForeignKey,
    Numeric,
    String,
    Text,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


# 1. Linked bank accounts
class BankAccount(Base):
    __tablename__ = "bank_accounts"

    bank_account_id: Mapped[int] = mapped_column(
        BigInteger, primary_key=True, autoincrement=True
    )
    user_id: Mapped[int] = mapped_column(BigInteger, nullable=False, index=True)
    bank_name: Mapped[str] = mapped_column(String(100), nullable=False)
    account_type: Mapped[str] = mapped_column(String(30), nullable=False)
    account_number_last4: Mapped[str] = mapped_column(String(4), nullable=False)
    ifsc_code: Mapped[str] = mapped_column(String(11), nullable=False)
    branch_name: Mapped[str | None] = mapped_column(String(100))
    available_balance: Mapped[Decimal] = mapped_column(
        Numeric(15, 2), nullable=False, default=0
    )
    is_primary: Mapped[bool] = mapped_column(Boolean, default=False)
    account_status: Mapped[str] = mapped_column(
        String(20), nullable=False, default="ACTIVE"
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )


# 2. Bharat Commerce wallet
class Wallet(Base):
    __tablename__ = "wallets"

    wallet_id: Mapped[int] = mapped_column(
        BigInteger, primary_key=True, autoincrement=True
    )
    user_id: Mapped[int] = mapped_column(BigInteger, nullable=False, unique=True)
    wallet_balance: Mapped[Decimal] = mapped_column(
        Numeric(15, 2), nullable=False, default=0
    )
    monthly_limit: Mapped[Decimal] = mapped_column(
        Numeric(15, 2), nullable=False, default=0
    )
    wallet_status: Mapped[str] = mapped_column(
        String(20), nullable=False, default="ACTIVE"
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )


# 3. Saved beneficiaries
class Beneficiary(Base):
    __tablename__ = "beneficiaries"

    beneficiary_id: Mapped[int] = mapped_column(
        BigInteger, primary_key=True, autoincrement=True
    )
    user_id: Mapped[int] = mapped_column(BigInteger, nullable=False, index=True)
    beneficiary_name: Mapped[str] = mapped_column(String(100), nullable=False)
    upi_id: Mapped[str | None] = mapped_column(String(100))
    mobile_number: Mapped[str | None] = mapped_column(String(15))
    bank_account_last4: Mapped[str | None] = mapped_column(String(4))
    ifsc_code: Mapped[str | None] = mapped_column(String(11))
    beneficiary_type: Mapped[str] = mapped_column(
        String(30), nullable=False, default="CUSTOMER"
    )
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )


# 4. Payment transactions
class PaymentTransaction(Base):
    __tablename__ = "payment_transactions"

    transaction_id: Mapped[int] = mapped_column(
        BigInteger, primary_key=True, autoincrement=True
    )
    user_id: Mapped[int] = mapped_column(BigInteger, nullable=False, index=True)
    bank_account_id: Mapped[int | None] = mapped_column(
        ForeignKey("bank_accounts.bank_account_id")
    )
    beneficiary_id: Mapped[int | None] = mapped_column(
        ForeignKey("beneficiaries.beneficiary_id")
    )
    transaction_reference: Mapped[str] = mapped_column(
        String(100), unique=True, nullable=False
    )
    transaction_type: Mapped[str] = mapped_column(String(40), nullable=False)
    payment_mode: Mapped[str] = mapped_column(String(30), nullable=False)
    amount: Mapped[Decimal] = mapped_column(Numeric(15, 2), nullable=False)
    direction: Mapped[str] = mapped_column(String(10), nullable=False)
    transaction_status: Mapped[str] = mapped_column(
        String(30), nullable=False, default="PENDING"
    )
    description: Mapped[str | None] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )


# 5. Payment authorization
class PaymentAuthorization(Base):
    __tablename__ = "payment_authorizations"

    authorization_id: Mapped[int] = mapped_column(
        BigInteger, primary_key=True, autoincrement=True
    )
    transaction_id: Mapped[int] = mapped_column(
        ForeignKey("payment_transactions.transaction_id"),
        nullable=False,
        unique=True,
    )
    authorization_method: Mapped[str] = mapped_column(String(50), nullable=False)
    authorization_status: Mapped[str] = mapped_column(
        String(30), nullable=False, default="PENDING"
    )
    authorized_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True)
    )
    failure_reason: Mapped[str | None] = mapped_column(String(255))
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )


# 6. Utility billers and providers
class Biller(Base):
    __tablename__ = "billers"

    biller_id: Mapped[int] = mapped_column(
        BigInteger, primary_key=True, autoincrement=True
    )
    biller_category: Mapped[str] = mapped_column(String(50), nullable=False)
    provider_name: Mapped[str] = mapped_column(String(100), nullable=False)
    provider_code: Mapped[str | None] = mapped_column(String(50), unique=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )


# 7. Utility bill payments
class BillPayment(Base):
    __tablename__ = "bill_payments"

    bill_payment_id: Mapped[int] = mapped_column(
        BigInteger, primary_key=True, autoincrement=True
    )
    transaction_id: Mapped[int] = mapped_column(
        ForeignKey("payment_transactions.transaction_id"),
        nullable=False,
        unique=True,
    )
    biller_id: Mapped[int] = mapped_column(
        ForeignKey("billers.biller_id"), nullable=False
    )
    consumer_number: Mapped[str] = mapped_column(String(100), nullable=False)
    bill_amount: Mapped[Decimal] = mapped_column(Numeric(15, 2), nullable=False)
    bill_status: Mapped[str] = mapped_column(
        String(30), nullable=False, default="PENDING"
    )
    bill_due_date: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
