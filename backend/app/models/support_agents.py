
from datetime import datetime

from sqlalchemy import (
    BigInteger,
    String,
    Boolean,
    DateTime,
    Identity,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class SupportAgent(Base):

    __tablename__ = "support_agents"

    agent_id: Mapped[int] = mapped_column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    agent_name: Mapped[str] = mapped_column(
        String(150),
        nullable=False
    )

    designation: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True
    )

    specialist_category: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True
    )

    mobile_number: Mapped[str | None] = mapped_column(
        String(15),
        nullable=True
    )

    is_verified: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        server_default=text("false")
    )

    availability_status: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
        server_default=text("'OFFLINE'")
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )
