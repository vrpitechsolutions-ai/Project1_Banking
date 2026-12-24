
from datetime import datetime

from sqlalchemy import (
    BigInteger,
    String,
    DateTime,
    ForeignKey,
    Identity,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class SupportAttachment(Base):

    __tablename__ = "support_attachments"

    attachment_id: Mapped[int] = mapped_column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    message_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("support_messages.message_id"),
        nullable=False
    )

    file_name: Mapped[str] = mapped_column(
        String(255),
        nullable=False
    )

    file_path: Mapped[str] = mapped_column(
        String(500),
        nullable=False
    )

    file_type: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True
    )

    file_size_bytes: Mapped[int | None] = mapped_column(
        BigInteger,
        nullable=True
    )

    uploaded_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )

    message = relationship("SupportMessage")
