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


# TABLE 1: PRODUCT_CATEGORIES
class ProductCategory(Base):
    __tablename__ = "product_categories"

    category_id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    category_name = Column(String(100), nullable=False, unique=True)
    description = Column(Text)
    parent_category_id = Column(
        BigInteger,
        ForeignKey("product_categories.category_id")
    )

    created_at = Column(DateTime, server_default=text("CURRENT_TIMESTAMP"))
    updated_at = Column(
    DateTime,
    server_default=text("CURRENT_TIMESTAMP"),
    onupdate=text("CURRENT_TIMESTAMP")
)

# TABLE 2: PRODUCTS
class Product(Base):
    __tablename__ = "products"

    product_id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    category_id = Column(
        BigInteger,
        ForeignKey("product_categories.category_id"),
        nullable=False
    )

    product_name = Column(String(150), nullable=False)
    sku = Column(String(50), nullable=False, unique=True)
    brand = Column(String(100))
    description = Column(Text)

    base_price = Column(Numeric(12, 2), nullable=False)
    gst_rate = Column(Numeric(5, 2), nullable=False, server_default=text("0"))
    status = Column(String(20), nullable=False, server_default=text("'ACTIVE'"))

    created_at = Column(DateTime, server_default=text("CURRENT_TIMESTAMP"))
    updated_at = Column(DateTime, server_default=text("CURRENT_TIMESTAMP"))


# TABLE 3: WAREHOUSES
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