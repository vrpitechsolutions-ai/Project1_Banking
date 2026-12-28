from sqlalchemy import (
    BigInteger,
    String,
    DateTime,
    Identity,
    text,
    Column
)
from sqlalchemy.orm import relationship

from app.db.base import Base


class Customer(Base):

    __tablename__ = "customers"

    customer_id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    full_name = Column(
        String(150),
        nullable=False
    )

    created_at = Column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )

    updated_at = Column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )

    # Existing Relationships
    bank_accounts = relationship(
        "BankAccount",
        back_populates="customer"
    )

    wallet_account = relationship(
        "WalletAccount",
        back_populates="customer",
        uselist=False
    )

    beneficiaries = relationship(
        "Beneficiary",
        back_populates="customer"
    )

    payment_transactions = relationship(
        "PaymentTransaction",
        back_populates="customer"
    )

    # New Figma 2 Relationships
    notifications = relationship(
        "Notification",
        back_populates="customer"
    )

    notification_preferences = relationship(
        "NotificationPreference",
        back_populates="customer"
    )

    # New KYC Relationship
    customer_kyc = relationship(
        "CustomerKYC",
        back_populates="customer",
        uselist=False
    )