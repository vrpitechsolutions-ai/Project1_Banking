"""Run from backend via python -m checks.smoke. SQLite test fixture only."""

import os, secrets

os.environ.update(
    DATABASE_URL="sqlite://",
    JWT_SECRET_KEY=secrets.token_hex(32),
    PROFILE_OTP_URL="",
    PROFILE_OTP_TOKEN="",
    DEMO_CUSTOMERS="{}",
)
from fastapi.testclient import TestClient
from app.main import app
from app.db.session import Base, get_db
from sqlalchemy import create_engine, Integer, BigInteger, CheckConstraint, MetaData
from sqlalchemy.pool import StaticPool
from sqlalchemy.orm import Session, configure_mappers
from unittest.mock import patch
from app.services import home_services
from app.services import profile_service
from app.models.dashboard import Product, Category
from app.models.wallet_accounts import WalletAccount
from app.models.customer import Customer
from app.core.config import settings
from sqlalchemy.engine import make_url

configure_mappers()
assert len(Base.metadata.sorted_tables) == 110
dbengine = create_engine(
    "sqlite://", poolclass=StaticPool, connect_args={"check_same_thread": False}
)
md = MetaData()
for name in """users user_profiles user_addresses devices revoked_tokens login_attempts otp_challenges
products product_categories shopping_cart_items wallet_snapshots wallet_accounts customers orders order_items
autopay_mandates customer_gold_holdings gold_price_history credit_offers promotional_offers dashboard_services
gold_investment_plans service_bookings""".split():
    tab = Base.metadata.tables[name].to_metadata(md)
    tab.indexes.clear()
    for c in list(tab.constraints):
        if isinstance(c, CheckConstraint):
            tab.constraints.remove(c)
    for col in tab.c:
        if isinstance(col.type, BigInteger):
            col.type = Integer()
md.create_all(dbengine)


def session():
    with Session(dbengine, autoflush=False) as db:
        yield db


app.dependency_overrides[get_db] = session
client = TestClient(app)
count = 0


def call(method, path, status=200, body=None, token=None):
    global count
    res = client.request(
        method,
        path,
        json=body,
        headers={"Authorization": "Bearer " + token} if token else {},
    )
    assert res.status_code == status, (method, path, status, res.status_code)
    count += 1
    if res.content:
        return res.json()


def login(i):
    email = f"trial{i}@example.com"
    password = secrets.token_urlsafe(18)
    call(
        "POST",
        "/auth/register",
        200,
        dict(
            full_name="Test Person",
            mobile_number=str(9000000000 + i),
            email=email,
            password=password,
        ),
    )
    return call("POST", "/auth/login", 200, dict(identifier=email, password=password))[
        "access_token"
    ]


a, b = login(1), login(2)
call("GET", "/api/profile", 401)
p = call("GET", "/api/profile", token=a)
body = {k: p[k] for k in ("fullName", "phone", "email", "gender", "dateOfBirth")}
body.update(gender="Female", dateOfBirth="2000-05-15")
call("PUT", "/api/profile", 200, body, a)
assert call("GET", "/api/profile", token=a)["gender"] == "Female"
for k, v, status in [
    ("email", "invalid", 422),
    ("phone", "123", 422),
    ("dateOfBirth", "2999-01-01", 422),
    ("email", "trial2@example.com", 409),
    ("phone", "9000000002", 409),
]:
    call("PUT", "/api/profile", status, {**body, k: v}, a)
call("POST", "/api/profile/send-otp", 503, dict(channel="email"), a)
with patch.object(profile_service, "deliver") as mock:
    for channel in ("phone", "email"):
        call("POST", "/api/profile/send-otp", 204, dict(channel=channel), a)
        code = mock.call_args.args[2]
        call(
            "POST",
            "/api/profile/verify-otp",
            400,
            dict(channel=channel, otp="000000"),
            a,
        )
        verified = call(
            "POST", "/api/profile/verify-otp", 200, dict(channel=channel, otp=code), a
        )
        assert verified[channel + "Verified"]
        call("POST", "/api/profile/verify-otp", 400, dict(channel=channel, otp=code), a)
addr = dict(
    type="Home",
    fullName="Test Person",
    phone="9000000001",
    pinCode="500001",
    houseFlat="11",
    street="Test",
    city="Test",
    state="Test",
    isDefault=True,
    landmark="Park",
)
path = "/api/addresses"
for i in [1, 2]:
    call("POST", path, 201, addr, a)
assert sum(t["isDefault"] for t in call("GET", path, token=a)) == 1
call("PUT", path + "/1", 404, addr, b)
call("PATCH", path + "/1/default", 404, None, b)
call("DELETE", path + "/1", 404, None, b)
call("PATCH", path + "/1/default", 200, None, a)
call("PUT", path + "/1", 200, addr, a)
call("DELETE", path + "/1", 204, None, a)
with Session(dbengine) as db:
    db.add(Category(product_category_name="Test"))
    db.add(
        Product(
            product_category_id=1,
            product_stock_code="S",
            product_name="Test",
            product_image_url="img",
            selling_price=20,
            maximum_retail_price=25,
            available_stock_quantity=10,
        )
    )
    db.add(
        Customer(
            customer_id=43,
            customer_code="T",
            full_name="Test",
            mobile_number="9000000001",
        )
    )
    db.add(WalletAccount(customer_id=43, wallet_balance=100))
    db.commit()
assert len(call("GET", "/home", token=a)["products"]) == 1
call("POST", "/cart/add", 200, dict(product_id="1", qty=2), a)
call("DELETE", "/cart/1", 404, None, b)
call("GET", "/orders", 409, None, a)
with patch.object(
    dbengine, "url", make_url("postgresql://localhost/banking_profile_api_test")
):
    settings.DEMO_CUSTOMERS = {"1": 43}
    call("POST", "/orders/checkout", 200, {}, a)
    assert len(call("GET", "/orders", token=a)) == 1
    assert not call("GET", "/cart", token=a)["items"]
    call("GET", "/orders", 409, None, b)
    call("POST", "/orders/checkout", 409, dict(product_id="1", qty=4), a)
    call("POST", "/orders/checkout", 200, dict(product_id="1"), a)
    with Session(dbengine) as db:
        assert db.query(WalletAccount).one().wallet_balance == 40
        assert db.get(Product, 1).stock_qty == 7
    call("POST", "/home/wallet/add", 200, dict(amount=50), a)
    call("POST", "/home/gold-sip/start", 200, dict(daily_amount=10), a)
    call("POST", "/home/gold/trade", 409, dict(action="buy", amount=20), a)
    from app.models.dashboard import GoldQuote, Service
    from datetime import datetime, timezone

    with Session(dbengine) as db:
        db.add(
            GoldQuote(
                price_date_time=datetime.now(timezone.utc),
                price_per_gram_24k_gold=10000,
            )
        )
        db.add(
            Service(
                service_code="REPAIR",
                service_name="Repair",
                service_icon_key="tool",
                navigation_path="/repair",
            )
        )
        db.commit()
    call("POST", "/home/gold/trade", 200, dict(action="buy", amount=20), a)
    call("POST", "/home/gold/trade", 200, dict(action="sell", amount=10), a)
    call(
        "POST",
        "/home/repair/book",
        200,
        dict(appliance="Fan", address="Test lane", scheduled_at="2099-01-01T10:00:00Z"),
        a,
    )
    call("GET", "/home", 200, None, a)
    call("POST", "/orders/checkout", 501, dict(pay_method="card", product_id="1"), a)
    call("POST", "/home/credit/activate", 501, None, a)
    call("POST", "/cart/add", 200, dict(product_id="1", qty=1), a)
    call("PATCH", "/cart/1", 200, dict(qty=2), a)
    call("DELETE", "/cart/1", 200, None, a)
call("POST", "/auth/send-otp", 503, dict(mobile_number="9000000001"))
with patch("app.services.auth_service.deliver") as mock:
    r = call("POST", "/auth/forgot-password", 200, dict(mobile_number="9000000002"))
    assert "development_otp" not in r and mock.called
    call(
        "POST",
        "/auth/reset-password",
        200,
        dict(
            mobile_number="9000000002",
            otp=mock.call_args.args[2],
            new_password=secrets.token_urlsafe(18),
        ),
    )
    call("GET", "/api/profile", 401, None, b)
call("POST", "/auth/logout", 200, None, a)
call("GET", "/api/profile", 401, None, a)
print("PASS", count, "requests, 110 mapped tables")
