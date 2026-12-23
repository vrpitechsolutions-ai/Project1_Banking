from sqlalchemy import (
    BigInteger,
    Column,
    DateTime,
    ForeignKey,
    Identity,
    Numeric,
    String,
    CheckConstraint,
    UniqueConstraint,
    text,
)

from app.db.session import Base


class WalletSnapshot(Base):
    __tablename__ = "wallet_snapshots"

    wallet_id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    user_id = Column(
        BigInteger,
        ForeignKey("users.user_id"),
        nullable=False
    )

    available_inr = Column(
        Numeric(18, 2),
        nullable=False
    )

    kyc_status = Column(
        String(24),
        nullable=False
    )

    as_of = Column(
        DateTime(timezone=True),
        nullable=False
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=text("now()"),
        nullable=False
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=text("now()"),
        nullable=False
    )

    __table_args__ = (
        CheckConstraint("available_inr >= 0"),
        UniqueConstraint("user_id"),
    )