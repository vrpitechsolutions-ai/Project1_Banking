
from datetime import datetime

from sqlalchemy import (
    BigInteger,
    String,
    DateTime,
    ForeignKey,
    Identity,
    Text,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class SupportMessage(Base):

    __tablename__ = "support_messages"

    message_id: Mapped[int] = mapped_column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    conversation_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("support_conversations.conversation_id"),
        nullable=False
    )

    sender_type: Mapped[str] = mapped_column(
        String(20),
        nullable=False
    )

    sender_id: Mapped[int | None] = mapped_column(
        BigInteger,
        nullable=True
    )

    message_content: Mapped[str] = mapped_column(
        Text,
        nullable=False
    )

    message_status: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        server_default=text("'SENT'")
    )

    sent_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )

    edited_at: Mapped[datetime | None] = mapped_column(
        DateTime,
        nullable=True
    )

    conversation = relationship("SupportConversation")
