from sqlalchemy import (
    Boolean,
    BigInteger,
    String,
    Text,
    DateTime,
    Identity,
    ForeignKey,
    Index,
    text,
    Column
)
from sqlalchemy.orm import relationship

from app.db.base import Base


class Notification(Base):

    __tablename__ = "notifications"

    __table_args__ = (
        Index(
            "idx_notifications_customer_date",
            "customer_id",
            text("created_at DESC")
        ),
        Index(
            "idx_notifications_customer_read",
            "customer_id",
            "is_read"
        ),
    )

    # Primary Key
    notification_id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    # Foreign Key
    customer_id = Column(
        BigInteger,
        ForeignKey(
            "customers.customer_id",
            name="fk_notification_customer"
        ),
        nullable=False
    )

    # Notification Details
    notification_title = Column(
        String(150),
        nullable=False
    )

    notification_message = Column(
        Text,
        nullable=False
    )

    notification_type = Column(
        String(50),
        nullable=False
    )

    related_entity_type = Column(
        String(50),
        nullable=True
    )

    related_entity_id = Column(
        BigInteger,
        nullable=True
    )

    # Read Status
    is_read = Column(
        Boolean,
        nullable=False,
        server_default=text("false")
    )

    # Timestamps
    created_at = Column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )

    read_at = Column(
        DateTime,
        nullable=True
    )

    # Relationship
    customer = relationship(
        "Customer",
        back_populates="notifications"
    )