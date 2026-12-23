
import sqlalchemy as sa
from app.db.session import Base


class WalletSnapshot(Base):
    __tablename__ = "wallet_snapshots"

    wallet_id = sa.Column(
        sa.BigInteger,
        sa.Identity(always=True),
        primary_key=True
    )

    user_id = sa.Column(
        sa.BigInteger,
        sa.ForeignKey("users.user_id"),
        nullable=False
    )

    balance_inr = sa.Column(
        sa.Numeric(18, 2),
        nullable=False,
        server_default="0"
    )

    currency = sa.Column(
        sa.String(3),
        nullable=False,
        server_default="INR"
    )

    snapshot_at = sa.Column(
        sa.DateTime(timezone=True),
        nullable=False,
        server_default=sa.func.now()
    )

    created_at = sa.Column(
        sa.DateTime(timezone=True),
        nullable=False,
        server_default=sa.func.now()
    )
