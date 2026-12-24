from sqlalchemy import Boolean ,Column , DateTime , Float , ForeignKey , Integer ,String,func 
from app.db.session import Base 

class Wallet(Base):
    __tablename__ = "wallets"

    user_id = Column(String(50),ForeignKey("users.id"),primary_key=True)
    balance = Column(Float,nullable=False , default=12450.0)
    active_mandates = Column(Integer,nullable=False , default=3)
    next_mandate_date = Column(String(30),nullable=False , default="05 jan")
    next_mandate_amount = Column(Float , nullable= False , default=1499.0)
    credit_limits = Column(Float , nullable=False , default=False)
    gold_grams = Column(Float , nullable=False , default=2.45)
    gold_rate = Column(Float, nullable= False , default=7820.0)
    gold_change_pct = Column(Float , nullable= False , default=1.4)
    delivery_city = Column(String(100),nullable=False , default="New Delhi | 10001")
    updated_at = Column(DateTime(timezone=True),server_default=func.now(),onupdate=func.now())


class ServiceCard(Base):
    __tablename__ = "service_cards"
    id = Column(Integer , primary_key=True , autoincrement=True)
    title = Column(String(60),nullable=False)
    subtitle = Column(String(80),nullable=False)
    icon_name = Column(String(40),nullable=False)
    sort_order = Column(Integer,nullable=False,default=1)
    is_active = Column(Boolean,nullable=False , default=True)


class PromoBanner(Base):
    __tablename__ = "promo_banners"    

    id = Column(Integer, primary_key=True , autoincrement=True)
    tag = Column(String(50),nullable=False)
    valid_text = Column(String(50),nullable=False)
    title = Column(String(150),nullable=False)
    description = Column(String(300),nullable=False)
    combo_title = Column(String(80),nullable=False)
    combo_price = Column(Float, nullable= False)
    combo_mrp = Column(Float, nullable= False)
    combo_emi_text = Column(String(120),nullable=False)
    is_active = Column(Boolean,  nullable=False , default= True)



class Product(Base):
    __tablename__ = "products"    

    id = Column(String(40),primary_key=True)
    category = Column(String(50),nullable=False)
    title = Column(String(120),nullable=False)
    details = Column(String(150),nullable=False)
    badge = Column(String(30),nullable=False)
    price = Column(Float,nullable=False)
    mrp = Column(Float,nullable=False)
    rating = Column(Float , nullable=False,default=4.5)
    reviews_text = Column(String(20),nullable=False , default="10k")
    delivery_text = Column(String(80),nullable=False)
    button_text = Column(String(30),nullable=False , default="Buy with 1-Click")
    image_url = Column(String(300),nullable=True)
    stock = Column(Integer,nullable=False,default=50)
    is_active = Column(Boolean,nullable=False , default=True)


class WealthOffer(Base):
    __tablename__ = "wealth_offers"    

    id = Column(String(40),primary_key=True)
    kind = Column(String(30),nullable=False)
    badge = Column(String(50),nullable=False)
    title = Column(String(100),nullable=False)
    highlight_value = Column(String(80),nullable=False)
    note_line_1 = Column(String(120),nullable=False)
    note_line_2 = Column(String(120),nullable=False)
    button_text = Column(String(50),nullable=False)
    is_active = Column(Boolean , nullable=False , default=True)


class CartItem(Base):
    __tablename__ = "cart_items"

    id = Column(Integer, primary_key=True , autoincrement=True)
    user_id = Column(String(50),ForeignKey("users.id"),nullable=False , index=True)
    product_id = Column(String(40),ForeignKey("product.id"),nullable=False)
    qty = Column(Integer,nullable=False,default=1)
    added_at = Column(DateTime(timezone=True),server_default=func.now())


class Order(Base):
    __tablename__ = "orders"

    id = Column(String(40),primary_key=True)
    user_id = Column(String(50),ForeignKey("users.id"),nullable=False,index=True)
    pay_method = Column(String(30),nullable=False)
    total_price = Column(Float , nullable=False)
    status = Column(String(30),nullable=False , default="placed")
    created_at = Column(DateTime(timezone=True),server_default=func.now())


class OrderItem(Base):
    __tablename__ = "order_items"

    id = Column(Integer , primary_key=True , autoincrement=True)
    order_id = Column(String(40),ForeignKey("orders.id"),nullable=False,index=True)
    product_id = Column(String(40),ForeignKey("products.id"),nullable=False)
    product_title = Column(String(120),nullable=False)
    unit_price = Column(Float , nullable=False)
    qty = Column(Integer , nullable=False)

class GoldSip(Base):
    __tablename__ = "gold_sips"    

    id = Column(Integer , primary_key=True , autoincrement=True)

    user_id = Column(String(50),ForeignKey("users.id"),nullable=False , index=True)

    daily_amount = Column(Float, nullable=False)
    status = Column(String(20),nullable=False , default="Active")
    created_at = Column(DateTime(timezone="True"),server_default=func.now())


class RepairBooking(Base):
    __tablename__ = "repair_bookings"

    id = Column(Integer,primary_key=True , autoincrement=True)
    user_id = Column(String(50),ForeignKey("users.id"),nullable=False, index=True)
    appliance = Column(String(80),nullable=False)
    address = Column(String(200),nullable=False)
    status = Column(String(30),nullable=False , default="Booked")
    created_at = Column(DateTime(timezone=True),server_default=func.now())

    
