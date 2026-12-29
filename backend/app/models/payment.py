from sqlalchemy import (
    Column,
    BigInteger,
    String,
    Text,
    Numeric,
    Integer,
    DateTime,
    ForeignKey,
    Identity,
    text,
)
from sqlalchemy.dialects.postgresql import JSONB

import sqlalchemy as sa
from sqlalchemy.orm import relationship
from app.db.session import Base


# TABLE 1: PAYMENT_RAILS
class PaymentRail(Base):
    __tablename__ = "payment_rails"

    rail_id = Column(BigInteger, Identity(always=True), primary_key=True)

    rail_code = Column(String(30), nullable=False, unique=True)
    rail_name = Column(String(100), nullable=False)
    rail_type = Column(String(50), nullable=False)

    status = Column(
        String(20),
        nullable=False,
        server_default=text("'ACTIVE'")
    )

    success_rate = Column(Numeric(5, 2))
    average_latency_ms = Column(Integer)
    peak_tps = Column(Integer)

    description = Column(Text)

    created_at = Column(
        DateTime,
        server_default=text("CURRENT_TIMESTAMP")
    )

    updated_at = Column(
        DateTime,
        server_default=text("CURRENT_TIMESTAMP"),
        onupdate=text("CURRENT_TIMESTAMP")
    )


# TABLE 2: PAYMENT_GATEWAYS
class PaymentGateway(Base):
    __tablename__ = "payment_gateways"

    gateway_id = Column(BigInteger, Identity(always=True), primary_key=True)

    rail_id = Column(
        BigInteger,
        ForeignKey("payment_rails.rail_id"),
        nullable=False
    )

    gateway_code = Column(String(50), nullable=False, unique=True)
    gateway_name = Column(String(150), nullable=False)
    provider_name = Column(String(150))

    gateway_status = Column(
        String(20),
        nullable=False,
        server_default=text("'ACTIVE'")
    )

    endpoint_url = Column(Text)
    description = Column(Text)

    created_at = Column(
        DateTime,
        server_default=text("CURRENT_TIMESTAMP")
    )

    updated_at = Column(
        DateTime,
        server_default=text("CURRENT_TIMESTAMP"),
        onupdate=text("CURRENT_TIMESTAMP")
    )


# TABLE 3: PAYMENT_TRANSACTIONS
class PaymentTransaction(Base):
    __tablename__ = "payment_transactions"

    transaction_id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    gateway_id = Column(
        BigInteger,
        ForeignKey("payment_gateways.gateway_id"),
        nullable=False
    )

    order_id = Column(
        BigInteger,
        ForeignKey("orders.order_id"),
        nullable=True
    )

    transaction_reference = Column(
        String(100),
        nullable=False,
        unique=True
    )

    customer_id = Column(
        BigInteger,
        ForeignKey("customers.customer_id"),
        nullable=True,
    )

    source_bank_account_id = Column(
        BigInteger,
        ForeignKey("bank_accounts.bank_account_id"),
        nullable=True,
    )

    source_wallet_id = Column(
        BigInteger,
        ForeignKey("wallet_accounts.wallet_id"),
        nullable=True,
    )

    beneficiary_id = Column(
        BigInteger,
        ForeignKey("beneficiaries.beneficiary_id"),
        nullable=True,
    )

    transaction_type = Column(String(50))
    payment_mode = Column(String(50))
    transaction_direction = Column(String(10))
    payee_name = Column(String(150))
    payee_identifier = Column(String(150))
    purpose = Column(String(255))
    transaction_date = Column(DateTime)
    receipt_url = Column(String(500))

    customer = relationship("Customer", back_populates="payment_transactions")
    source_bank_account = relationship("BankAccount", back_populates="payment_transactions")
    source_wallet = relationship("WalletAccount", back_populates="payment_transactions")
    beneficiary = relationship("Beneficiary", back_populates="payment_transactions")
    authorization = relationship("PaymentAuthorization", back_populates="transaction", uselist=False)
    bill_payment = relationship("BillPayment", back_populates="transaction", uselist=False)

    __table_args__ = (
        sa.CheckConstraint(
            "transaction_direction IN ('DEBIT', 'CREDIT')",
            name="chk_transaction_direction",
        ),
        sa.Index("idx_transaction_customer_date", "customer_id", sa.text("transaction_date DESC")),
        sa.Index("idx_transaction_status", "transaction_status"),
    )

    rrn = Column(String(30))
    merchant_reference = Column(String(100))

    amount = Column(Numeric(15, 2), nullable=False)

    currency = Column(
        String(3),
        nullable=False,
        server_default=text("'INR'")
    )

    transaction_status = Column(
        String(30),
        nullable=False,
        server_default=text("'PENDING'")
    )

    # Additional fields required by Figma transaction logs
    payment_method = Column(String(50), nullable=True)

    bank_response_code = Column(String(30), nullable=True)

    latency_ms = Column(Integer, nullable=True)

    response_details = Column(JSONB, nullable=True)

    failure_reason = Column(Text)

    initiated_at = Column(
        DateTime,
        server_default=text("CURRENT_TIMESTAMP")
    )

    completed_at = Column(DateTime)


# TABLE 4: PAYMENT_SETTLEMENTS
class PaymentSettlement(Base):
    __tablename__ = "payment_settlements"

    settlement_id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    transaction_id = Column(
        BigInteger,
        ForeignKey("payment_transactions.transaction_id"),
        nullable=False
    )

    settlement_reference = Column(
        String(100),
        nullable=False,
        unique=True
    )

    settlement_amount = Column(Numeric(15, 2), nullable=False)

    settlement_status = Column(
        String(30),
        nullable=False,
        server_default=text("'PENDING'")
    )

    reconciliation_status = Column(
        String(30),
        nullable=False,
        server_default=text("'PENDING'")
    )

    scheduled_at = Column(DateTime)
    settled_at = Column(DateTime)

    settlement_sla_minutes = Column(Integer)
    remarks = Column(Text)

    created_at = Column(
        DateTime,
        server_default=text("CURRENT_TIMESTAMP")
    )

    updated_at = Column(
        DateTime,
        server_default=text("CURRENT_TIMESTAMP"),
        onupdate=text("CURRENT_TIMESTAMP")
    )


# TABLE 5: PAYMENT_SWITCH_EVENTS
class PaymentSwitchEvent(Base):
    __tablename__ = "payment_switch_events"

    event_id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    rail_id = Column(
        BigInteger,
        ForeignKey("payment_rails.rail_id"),
        nullable=False
    )

    gateway_id = Column(
        BigInteger,
        ForeignKey("payment_gateways.gateway_id")
    )

    transaction_id = Column(
        BigInteger,
        ForeignKey("payment_transactions.transaction_id"),
        nullable=True
    )

    event_type = Column(String(50), nullable=False)

    severity = Column(
        String(20),
        nullable=False,
        server_default=text("'INFO'")
    )

    event_message = Column(Text, nullable=False)

    latency_ms = Column(Integer)

    event_status = Column(
        String(30),
        nullable=False,
        server_default=text("'OPEN'")
    )

    occurred_at = Column(
        DateTime,
        server_default=text("CURRENT_TIMESTAMP")
    )

    resolved_at = Column(DateTime)


# TABLE 6: PAYMENT_RAIL_METRICS
class PaymentRailMetric(Base):
    __tablename__ = "payment_rail_metrics"

    metric_id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    rail_id = Column(
        BigInteger,
        ForeignKey("payment_rails.rail_id"),
        nullable=False
    )

    success_rate = Column(Numeric(5, 2))
    average_latency_ms = Column(Integer)
    peak_tps = Column(Integer)

    transaction_count = Column(BigInteger)
    transaction_volume = Column(Numeric(18, 2))

    recorded_at = Column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )
