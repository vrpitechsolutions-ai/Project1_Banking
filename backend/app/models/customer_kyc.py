from sqlalchemy import (
    BigInteger,
    String,
    DateTime,
    Identity,
    ForeignKey,
    UniqueConstraint,
    CheckConstraint,
    text,
    Column
)

from sqlalchemy.orm import relationship

from app.db.base import Base


class CustomerKYC(Base):

    __tablename__ = "customer_kyc"

    __table_args__ = (
        UniqueConstraint(
            "customer_id",
            name="customer_kyc_customer_id_key"
        ),

        CheckConstraint(
            "kyc_status IN ('PENDING', 'VERIFIED', 'REJECTED')",
            name="chk_kyc_status"
        ),

        CheckConstraint(
            "kyc_level IN ('BASIC', 'FULL')",
            name="chk_kyc_level"
        ),
    )

    # Primary Key
    kyc_id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    # Foreign Key
    customer_id = Column(
        BigInteger,
        ForeignKey(
            "customers.customer_id",
            name="fk_customer_kyc_customer"
        ),
        nullable=False
    )

    # KYC Status
    kyc_status = Column(
        String(30),
        nullable=False,
        server_default=text("'PENDING'")
    )

    # KYC Level
    kyc_level = Column(
        String(30),
        nullable=False,
        server_default=text("'BASIC'")
    )

    # Verification Date
    verified_at = Column(
        DateTime,
        nullable=True
    )

    # Created Date
    created_at = Column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )

    # Updated Date
    updated_at = Column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )

    # Relationship
    customer = relationship(
        "Customer",
        back_populates="customer_kyc"
    )