
from sqlalchemy import (
    Column,
    BigInteger,
    String,
    Numeric,
    DateTime,
    ForeignKey,
    Identity,
    text,
)

from app.db.session import Base


# TABLE 1: ORDERS
class Order(Base):
    __tablename__ = "orders"

    order_id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    customer_id = Column(
        BigInteger,
        ForeignKey("customers.customer_id"),
        nullable=False
    )

    order_number = Column(
        String(50),
        nullable=False,
        unique=True
    )

    order_channel = Column(String(50), nullable=False)

    order_status = Column(
        String(30),
        nullable=False,
        server_default=text("'PLACED'")
    )

    payment_status = Column(
        String(30),
        nullable=False,
        server_default=text("'PENDING'")
    )

    subtotal = Column(Numeric(15, 2), nullable=False)
    tax_amount = Column(
        Numeric(15, 2),
        nullable=False,
        server_default=text("0")
    )

    discount_amount = Column(
        Numeric(15, 2),
        nullable=False,
        server_default=text("0")
    )

    total_amount = Column(Numeric(15, 2), nullable=False)

    currency = Column(
        String(3),
        nullable=False,
        server_default=text("'INR'")
    )

    placed_at = Column(
        DateTime,
        server_default=text("CURRENT_TIMESTAMP")
    )

    created_at = Column(
        DateTime,
        server_default=text("CURRENT_TIMESTAMP")
    )

    updated_at = Column(
        DateTime,
        server_default=text("CURRENT_TIMESTAMP"),
        onupdate=text("CURRENT_TIMESTAMP")
    )


# TABLE 2: ORDER_ITEMS
class OrderItem(Base):
    __tablename__ = "order_items"

    order_item_id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    order_id = Column(
        BigInteger,
        ForeignKey("orders.order_id"),
        nullable=False
    )

    product_id = Column(
        BigInteger,
        ForeignKey("products.product_id"),
        nullable=False
    )

    quantity = Column(BigInteger, nullable=False)

    unit_price = Column(Numeric(12, 2), nullable=False)

    gst_rate = Column(
        Numeric(5, 2),
        nullable=False,
        server_default=text("0")
    )

    discount_amount = Column(
        Numeric(12, 2),
        nullable=False,
        server_default=text("0")
    )

    line_total = Column(Numeric(15, 2), nullable=False)

    created_at = Column(
        DateTime,
        server_default=text("CURRENT_TIMESTAMP")
    )


# TABLE 3: ORDER_FULFILLMENTS
class OrderFulfillment(Base):
    __tablename__ = "order_fulfillments"

    fulfillment_id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    order_id = Column(
        BigInteger,
        ForeignKey("orders.order_id"),
        nullable=False
    )

    warehouse_id = Column(
        BigInteger,
        ForeignKey("warehouses.warehouse_id"),
        nullable=False
    )

    fulfillment_reference = Column(
        String(100),
        nullable=False,
        unique=True
    )

    courier_name = Column(String(100))
    tracking_number = Column(String(100))

    fulfillment_status = Column(
        String(30),
        nullable=False,
        server_default=text("'PENDING'")
    )

    shipped_at = Column(DateTime)
    expected_delivery_at = Column(DateTime)
    delivered_at = Column(DateTime)

    delivery_notes = Column(String(500))

    created_at = Column(
        DateTime,
        server_default=text("CURRENT_TIMESTAMP")
    )

    updated_at = Column(
        DateTime,
        server_default=text("CURRENT_TIMESTAMP"),
        onupdate=text("CURRENT_TIMESTAMP")
    )

