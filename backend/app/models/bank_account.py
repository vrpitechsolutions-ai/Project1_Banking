
import sqlalchemy as sa
from app.db.session import Base


class BankAccount(Base):
    __tablename__ = "bank_accounts"

    account_id = sa.Column(
        sa.BigInteger,
        sa.Identity(always=True),
        primary_key=True
    )

    user_id = sa.Column(
        sa.BigInteger,
        sa.ForeignKey("users.user_id"),
        nullable=False
    )

    bank_name = sa.Column(sa.String(100), nullable=False)

    account_number_encrypted = sa.Column(sa.LargeBinary)

    account_number_last4 = sa.Column(sa.String(4), nullable=False)

    ifsc_code = sa.Column(sa.String(11), nullable=False)

    account_type = sa.Column(sa.String(30))

    account_status = sa.Column(
        sa.String(20),
        nullable=False,
        server_default="ACTIVE"
    )

    created_at = sa.Column(
        sa.DateTime(timezone=True),
        nullable=False,
        server_default=sa.func.now()
    )

    updated_at = sa.Column(
        sa.DateTime(timezone=True),
        nullable=False,
        server_default=sa.func.now(),
        onupdate=sa.func.now()
    )
