from sqlalchemy import (
    BigInteger,
    String,
    Boolean,
    DateTime,
    Identity,
    ForeignKey,
    UniqueConstraint,
    text,
    Column
)

from sqlalchemy.orm import relationship

from app.db.base import Base


class NotificationPreference(Base):

    __tablename__ = "notification_preferences"

    __table_args__ = (
        UniqueConstraint(
            "customer_id",
            "notification_type",
            name="uq_customer_notification_type"
        ),
    )

    # Primary Key
    preference_id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    # Foreign Key
    customer_id = Column(
        BigInteger,
        ForeignKey(
            "customers.customer_id",
            name="fk_notification_preference_customer"
        ),
        nullable=False
    )

    # Notification Settings
    notification_type = Column(
        String(50),
        nullable=False
    )

    is_enabled = Column(
        Boolean,
        nullable=False,
        server_default=text("true")
    )

    # Updated Date
    updated_at = Column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )

    # Relationship
    customer = relationship(
        "Customer",
        back_populates="notification_preferences"
    )