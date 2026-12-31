from sqlalchemy.orm import relationship
from datetime import datetime
from decimal import Decimal

from sqlalchemy import (
    BigInteger,
    Numeric,
    Boolean,
    String,
    DateTime,
    Identity,
    ForeignKey,
    UniqueConstraint,
    CheckConstraint,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class WalletAccount(Base):

    __tablename__ = "wallet_accounts"

    __table_args__ = (
        CheckConstraint(
            "auto_top_up_threshold IS NULL OR (auto_top_up_threshold > 0 "
            "AND auto_top_up_threshold <> 'NaN'::numeric)",
            name="chk_wallet_topup_threshold",
        ),
        UniqueConstraint(
            "customer_id",
            name="wallet_accounts_customer_id_key"
        ),
        CheckConstraint(
            "wallet_balance >= 0",
            name="chk_wallet_balance"
        ),
    )

    wallet_id: Mapped[int] = mapped_column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    customer_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey(
            "customers.customer_id",
            name="fk_wallet_customer"
        ),
        nullable=False
    )

    wallet_balance: Mapped[Decimal] = mapped_column(
        Numeric(15, 2),
        nullable=False,
        server_default=text("0")
    )

    monthly_limit: Mapped[Decimal | None] = mapped_column(
        Numeric(15, 2),
        nullable=True
    )

    auto_top_up_enabled: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        server_default=text("false")
    )

    auto_top_up_amount: Mapped[Decimal | None] = mapped_column(
        Numeric(15, 2),
        nullable=True
    )

    auto_top_up_threshold: Mapped[Decimal | None] = mapped_column(
        Numeric(15, 2), nullable=True
    )

    wallet_status: Mapped[str] = mapped_column(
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
        back_populates="wallet_account"
    )

    payment_transactions = relationship(
        "PaymentTransaction",
        back_populates="source_wallet"
    )