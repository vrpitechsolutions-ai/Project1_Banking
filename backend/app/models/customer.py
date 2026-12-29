
from sqlalchemy import (
    Column,
    BigInteger,
    String,
    DateTime,
    Boolean,
    ForeignKey,
    Identity,
    text,
)

from sqlalchemy.orm import relationship
from app.db.session import Base


# TABLE 1: CUSTOMERS
class Customer(Base):
    __tablename__ = "customers"

    customer_id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    bank_accounts = relationship("BankAccount", back_populates="customer")
    wallet_account = relationship("WalletAccount", back_populates="customer", uselist=False)
    beneficiaries = relationship("Beneficiary", back_populates="customer")
    payment_transactions = relationship("PaymentTransaction", back_populates="customer")
    notifications = relationship("Notification", back_populates="customer")
    notification_preferences = relationship("NotificationPreference", back_populates="customer")
    customer_kyc = relationship("CustomerKYC", back_populates="customer")

    customer_code = Column(String(30), nullable=False, unique=True)
    full_name = Column(String(150), nullable=False)
    email = Column(String(150))
    mobile_number = Column(String(15), nullable=False)

    customer_tier = Column(
        String(30),
        nullable=False,
        server_default=text("'SILVER'")
    )

    customer_status = Column(
        String(20),
        nullable=False,
        server_default=text("'ACTIVE'")
    )

    registered_at = Column(
        DateTime,
        server_default=text("CURRENT_TIMESTAMP")
    )

    created_at = Column(
        DateTime,
        server_default=text("CURRENT_TIMESTAMP")
    )

    updated_at = Column(
    DateTime,
    server_default=text("CURRENT_TIMESTAMP"),
    onupdate=text("CURRENT_TIMESTAMP")
)

    # TABLE 2: CUSTOMER_ADDRESSES
class CustomerAddress(Base):
    __tablename__ = "customer_addresses"

    address_id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    customer_id = Column(
        BigInteger,
        ForeignKey("customers.customer_id"),
        nullable=False
    )

    address_type = Column(
        String(20),
        nullable=False,
        server_default=text("'DELIVERY'")
    )

    address_line1 = Column(String(200), nullable=False)
    address_line2 = Column(String(200))
    landmark = Column(String(150))

    city = Column(String(100), nullable=False)
    state = Column(String(100), nullable=False)
    pincode = Column(String(10), nullable=False)
    country = Column(
        String(100),
        nullable=False,
        server_default=text("'India'")
    )

    is_default = Column(
        Boolean,
        nullable=False,
        server_default=text("false")
    )

    created_at = Column(
        DateTime,
        server_default=text("CURRENT_TIMESTAMP")
    )

    updated_at = Column(
    DateTime,
    server_default=text("CURRENT_TIMESTAMP"),
    onupdate=text("CURRENT_TIMESTAMP")
)

    # TABLE 3: CUSTOMER_KYC
class CustomerKYC(Base):
    customer = relationship("Customer", back_populates="customer_kyc")
    __tablename__ = "customer_kyc"

    kyc_id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    customer_id = Column(
        BigInteger,
        ForeignKey("customers.customer_id"),
        nullable=False
    )

    document_type = Column(
        String(20),
        nullable=False
    )

    masked_document_number = Column(String(30))

    verification_status = Column(
        String(20),
        nullable=False,
        server_default=text("'PENDING'")
    )

    verification_reference = Column(String(100))

    verified_at = Column(DateTime)

    created_at = Column(
        DateTime,
        server_default=text("CURRENT_TIMESTAMP")
    )

    updated_at = Column(
    DateTime,
    server_default=text("CURRENT_TIMESTAMP"),
    onupdate=text("CURRENT_TIMESTAMP")
)
