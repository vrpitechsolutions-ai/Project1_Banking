from sqlalchemy import (
    BigInteger,
    String,
    Date,
    DateTime,
    Identity,
    ForeignKey,
    UniqueConstraint,
    Index,
    text,
    Column
)

from sqlalchemy.orm import relationship

from app.db.base import Base


class BillPayment(Base):

    __tablename__ = "bill_payments"

    __table_args__ = (
        UniqueConstraint(
            "transaction_id",
            name="bill_payments_transaction_id_key"
        ),

        Index(
            "idx_bill_category",
            "bill_category"
        ),
    )

    # Primary Key
    bill_payment_id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    # Foreign Key
    transaction_id = Column(
        BigInteger,
        ForeignKey(
            "payment_transactions.transaction_id",
            name="fk_bill_transaction"
        ),
        nullable=False
    )

    # Bill Details
    bill_category = Column(
        String(50),
        nullable=False
    )

    provider_name = Column(
        String(150),
        nullable=False
    )

    consumer_reference = Column(
        String(100),
        nullable=True
    )

    registered_mobile = Column(
        String(15),
        nullable=True
    )

    billing_period = Column(
        String(50),
        nullable=True
    )

    due_date = Column(
        Date,
        nullable=True
    )

    # Payment Status
    bill_status = Column(
        String(30),
        nullable=False,
        server_default=text("'PENDING'")
    )

    # Created Date
    created_at = Column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )

    # Relationship
    transaction = relationship(
        "PaymentTransaction",
        back_populates="bill_payment"
    )