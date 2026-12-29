from datetime import datetime

from sqlalchemy import (
    BigInteger,
    String,
    DateTime,
    Identity,
    ForeignKey,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class PaymentAuthorization(Base):

    __tablename__ = "payment_authorizations"

    authorization_id: Mapped[int] = mapped_column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    transaction_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey(
            "payment_transactions.transaction_id",
            name="fk_authorization_transaction"
        ),
        nullable=False,
        unique=True
    )

    authorization_method: Mapped[str | None] = mapped_column(
        String(50),
        nullable=True
    )

    authorization_status: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
        server_default=text("'PENDING'")
    )

    authorized_at: Mapped[datetime | None] = mapped_column(
        DateTime,
        nullable=True
    )

    failure_reason: Mapped[str | None] = mapped_column(
        String(255),
        nullable=True
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )

    # Relationship

    transaction = relationship(
        "PaymentTransaction",
        back_populates="authorization"
    )