from sqlalchemy import (
    Column,
    BigInteger,
    String,
    Text,
    Numeric,
    Boolean,
    DateTime,
    ForeignKey,
    Identity,
    text,
)

from app.db.session import Base


# Canonical category and product models live in dashboard.
from app.models.dashboard import Category as ProductCategory, Product as Product


class Warehouse(Base):
    __tablename__ = "warehouses"

    warehouse_id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    warehouse_name = Column(String(150), nullable=False)
    city = Column(String(100), nullable=False)
    state = Column(String(100), nullable=False)
    pincode = Column(String(10), nullable=False)
    address = Column(Text)
    status = Column(String(20), nullable=False, server_default=text("'ACTIVE'"))

    created_at = Column(DateTime, server_default=text("CURRENT_TIMESTAMP"))


# TABLE 4: INVENTORY_STOCK
class InventoryStock(Base):
    __tablename__ = "inventory_stock"

    inventory_id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    product_id = Column(
        BigInteger,
        ForeignKey("products.product_id"),
        nullable=False
    )

    warehouse_id = Column(
        BigInteger,
        ForeignKey("warehouses.warehouse_id"),
        nullable=False
    )

    available_quantity = Column(BigInteger, nullable=False, server_default=text("0"))
    reserved_quantity = Column(BigInteger, nullable=False, server_default=text("0"))
    reorder_level = Column(BigInteger, nullable=False, server_default=text("0"))

    updated_at = Column(DateTime, server_default=text("CURRENT_TIMESTAMP"))


# TABLE 5: PRODUCT_PINCODE_SERVICEABILITY
class ProductPincodeServiceability(Base):
    __tablename__ = "product_pincode_serviceability"

    id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    product_id = Column(
        BigInteger,
        ForeignKey("products.product_id"),
        nullable=False
    )

    pincode = Column(String(10), nullable=False)
    is_available = Column(Boolean, nullable=False, server_default=text("true"))
    estimated_delivery_days = Column(BigInteger)

    created_at = Column(DateTime, server_default=text("CURRENT_TIMESTAMP"))