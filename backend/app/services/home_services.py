"""Use shared SQLAlchemy models. Financial simulations require a local test fixture."""

from datetime import datetime, timedelta, timezone
from decimal import Decimal
from uuid import uuid4

from fastapi import HTTPException
from app.core.config import settings
from app.models.home import (
    AutopayMandate,
    CartItem,
    Category,
    CreditOffer,
    GoldHolding,
    GoldQuote,
    GoldSip,
    Order,
    OrderItem,
    Product,
    Promotion,
    Service,
    ServiceBooking,
    WalletAccount,
    WalletSnapshot,
)
from app.models.user import User


def _lock(db, uid):
    db.query(User.user_id).filter_by(user_id=uid).with_for_update().one()


def _link(db, uid, required=True):
    # Never grant order access from matching phone numbers, email or ID equality.
    url = db.get_bind().url
    links = settings.DEMO_CUSTOMERS
    cid = links.get(str(uid))
    if (
        url.database == "banking_profile_api_test"
        and url.host in {"127.0.0.1", "localhost", "::1"}
        and cid
        and list(links.values()).count(cid) == 1
    ):
        return cid
    if required:
        raise HTTPException(409, "An explicit local test customer link is required")


def _wallet(db, uid):
    row = (
        db.query(WalletAccount)
        .filter_by(customer_id=_link(db, uid), wallet_status="ACTIVE")
        .with_for_update()
        .first()
    )
    if not row:
        raise HTTPException(409, "Test customer needs an active wallet")
    return row


def _money(value):
    amount = Decimal(str(value))
    if (
        not amount.is_finite()
        or amount <= 0
        or amount != amount.quantize(Decimal("0.01"))
    ):
        raise HTTPException(
            422, "Use a positive amount with at most two decimal places"
        )
    return amount


def _product_id(value):
    if (
        not value
        or not value.isascii()
        or not value.isdigit()
        or len(value) > 19
        or not 0 < int(value) < 2**63
    ):
        raise HTTPException(422, "Expected a positive numeric product ID")
    return int(value)


def _cart(db, uid):
    return db.query(CartItem).filter_by(user_id=uid)


def get_cart_summary(db, user_id):
    items = []
    price = mrp = Decimal(0)
    for c, p in (
        db.query(CartItem, Product)
        .join(Product, Product.product_id == CartItem.product_id)
        .filter(CartItem.user_id == user_id)
        .order_by(CartItem.cart_item_id)
    ):
        subtotal = p.selling_price * c.quantity
        price += subtotal
        mrp += p.maximum_retail_price * c.quantity
        items.append(
            dict(
                id=c.cart_item_id,
                product_id=str(p.product_id),
                title=p.title,
                image_url=p.image_url,
                price=p.selling_price,
                mrp=p.maximum_retail_price,
                qty=c.quantity,
                line_total=subtotal,
            )
        )
    return dict(
        items=items,
        total_items=sum(i["qty"] for i in items),
        total_mrp=mrp,
        total_price=price,
        total_saved=mrp - price,
    )


def _available(p, qty):
    if not p or not p.is_active:
        raise HTTPException(404, "Product unavailable")
    if not 1 <= qty <= 20 or qty > p.available_stock_quantity:
        raise HTTPException(409, "Quantity exceeds stock or the per-item limit")


def add_to_cart(db, user_id, data):
    _lock(db, user_id)
    pid = _product_id(data.product_id)
    item = _cart(db, user_id).filter_by(product_id=pid).first()
    qty = (item.quantity if item else 0) + data.qty
    _available(db.get(Product, pid), qty)
    if item:
        item.quantity = qty
    else:
        db.add(CartItem(user_id=user_id, product_id=pid, product_quantity=qty))
    db.commit()
    return get_cart_summary(db, user_id)


def update_cart_item(db, user_id, item_id, data):
    _lock(db, user_id)
    item = _cart(db, user_id).filter_by(cart_item_id=item_id).first()
    if not item:
        raise HTTPException(404, "Cart item not found")
    if data and data.qty:
        _available(db.get(Product, item.product_id), data.qty)
        item.quantity = data.qty
    else:
        db.delete(item)
    db.commit()
    return get_cart_summary(db, user_id)


def remove_cart_item(db, user_id, item_id):
    return update_cart_item(db, user_id, item_id, None)


def build_home_screen(db, user):
    uid = user.user_id
    now = datetime.now(timezone.utc)
    snapshot = db.query(WalletSnapshot).filter_by(user_id=uid).first()
    cid = _link(db, uid, False)
    wallet = db.query(WalletAccount).filter_by(customer_id=cid).first() if cid else None
    balance = (
        wallet.wallet_balance
        if wallet
        else (snapshot.available_balance if snapshot else None)
    )
    mandates = db.query(AutopayMandate).filter_by(user_id=uid, autopay_status="ACTIVE")
    next_run = (
        mandates.filter(AutopayMandate.next_payment_date_time >= now)
        .order_by(AutopayMandate.next_payment_date_time)
        .first()
    )
    holding = db.query(GoldHolding).filter_by(user_id=uid).first()
    rate = db.query(GoldQuote).order_by(GoldQuote.price_date_time.desc()).first()
    offers = (
        db.query(CreditOffer)
        .filter_by(user_id=uid)
        .filter(CreditOffer.offer_expiry_date_time > now)
        .all()
    )
    promo = (
        db.query(Promotion)
        .filter(
            Promotion.offer_start_date_time <= now, Promotion.offer_end_date_time > now
        )
        .first()
    )
    products = [
        dict(
            id=str(p.product_id),
            category=c.product_category_name,
            title=p.title,
            details=p.description or "",
            badge=p.brand or "",
            price=p.selling_price,
            mrp=p.maximum_retail_price,
            save_amount=p.maximum_retail_price - p.selling_price,
            rating=p.average_rating,
            reviews_text=str(p.rating_count),
            delivery_text="",
            button_text="Add to cart",
            image_url=p.image_url,
            stock=p.stock_qty,
        )
        for p, c in db.query(Product, Category)
        .join(Category, Product.product_category_id == Category.product_category_id)
        .filter(Product.is_active.is_(True))
        .order_by(Product.product_id)
    ]
    gold = dict(
        title="Gold",
        grams=holding.total_24k_gold_weight_grams if holding else None,
        live_rate=rate.price_per_gram_24k_gold if rate else None,
        change_pct=None,
    )
    return dict(
        user=dict(
            id=str(uid),
            name=user.full_name,
            greeting=f"Namaste, {user.full_name}",
            kyc_status=snapshot.kyc_status if snapshot else None,
            delivery_city=None,
        ),
        cart_count=get_cart_summary(db, uid)["total_items"],
        top_cards=dict(
            wallet=dict(
                title="Wallet", balance=balance, note="Demo" if wallet else "Snapshot"
            ),
            autopay=dict(
                title="AutoPay",
                active_mandates=mandates.count(),
                next_run=next_run.next_payment_date_time if next_run else None,
            ),
            credit=dict(title="Credit offers", limit=None, is_active=False, note=""),
            gold_vault=gold,
            gold_valut=gold,
        ),
        services=[
            dict(
                id=s.service_id,
                title=s.service_name,
                subtitle=s.service_description,
                icon_name=s.service_icon_key,
            )
            for s in db.query(Service)
            .filter_by(is_active=True)
            .order_by(Service.display_order)
        ],
        promo_banner=dict(
            title=promo.headline,
            description=promo.description,
            valid_text=promo.ends_at,
            tag="",
            combo=None,
        )
        if promo
        else None,
        products=products,
        wealth_hub=[
            dict(
                id=str(o.credit_offer_id),
                kind=o.credit_offer_type,
                title=o.lender_name,
                highlight_value=str(o.offered_credit_amount),
                badge="",
                note_line_1="",
                note_line_2="",
                button_text="View offer",
            )
            for o in offers
        ],
        repair_services=dict(
            title="Appliance repair",
            subtitle="Request a booking",
            button_text="Book service",
        ),
    )


def add_money(db, user_id, data):
    w = _wallet(db, user_id)
    w.wallet_balance += _money(data.amount)
    db.commit()
    return dict(message="Demo balance updated", balance=w.wallet_balance)


def activate_credit(db, user_id):
    raise HTTPException(501, "Credit activation requires the lender integration")


def trade_gold(db, user_id, data):
    w = _wallet(db, user_id)
    amount = _money(data.amount)
    rate = db.query(GoldQuote).order_by(GoldQuote.price_date_time.desc()).first()
    if not rate:
        raise HTTPException(409, "No gold price available")
    grams = (amount / rate.price_per_gram_24k_gold).quantize(Decimal("0.000001"))
    h = db.query(GoldHolding).filter_by(user_id=user_id).with_for_update().first()
    current = h.total_24k_gold_weight_grams if h else Decimal(0)
    if (
        not grams
        or (data.action == "buy" and w.wallet_balance < amount)
        or (data.action == "sell" and current < grams)
    ):
        raise HTTPException(409, "Insufficient balance or invalid trade size")
    if not h:
        h = GoldHolding(user_id=user_id)
        db.add(h)
    direction = 1 if data.action == "buy" else -1
    h.total_24k_gold_weight_grams = current + direction * grams
    w.wallet_balance -= direction * amount
    db.commit()
    return dict(
        demo=True, balance=w.wallet_balance, gold_grams=h.total_24k_gold_weight_grams
    )


def start_gold_sip(db, user_id, data):
    _link(db, user_id)
    plan = GoldSip(
        user_id=user_id,
        investment_amount=_money(data.daily_amount),
        investment_frequency="DAILY",
        investment_status="ACTIVE",
        next_investment_date_time=datetime.now(timezone.utc) + timedelta(days=1),
    )
    db.add(plan)
    db.commit()
    return dict(
        demo=True,
        sip_id=plan.gold_investment_plan_id,
        daily_amount=plan.investment_amount,
        status=plan.investment_status,
    )


def book_repair(db, user_id, data):
    service = db.query(Service).filter_by(service_code="REPAIR", is_active=True).first()
    if not service:
        raise HTTPException(409, "Repair service unavailable")
    booking = ServiceBooking(
        user_id=user_id,
        service_id=service.service_id,
        service_address=data.address,
        scheduled_service_date_time=data.scheduled_at,
        booking_status="REQUESTED",
    )
    db.add(booking)
    db.commit()
    return dict(
        booking_id=booking.booking_id,
        appliance=data.appliance,
        status=booking.booking_status,
    )


def place_order(db, user_id, data):
    if data.pay_method != "wallet":
        raise HTTPException(501, "Card and EMI need a payment provider")
    _lock(db, user_id)
    wallet = _wallet(db, user_id)
    direct = data.product_id is not None
    cart = [] if direct else _cart(db, user_id).with_for_update().all()
    lines = (
        {_product_id(data.product_id): data.qty}
        if direct
        else {c.product_id: c.quantity for c in cart}
    )
    if not lines:
        raise HTTPException(400, "Empty cart")
    products = {}
    for pid in sorted(lines):
        p = db.query(Product).filter_by(product_id=pid).with_for_update().first()
        _available(p, lines[pid])
        products[pid] = p
    total = sum(p.selling_price * lines[pid] for pid, p in products.items())
    if wallet.wallet_balance < total:
        raise HTTPException(409, "Insufficient demo balance")
    wallet.wallet_balance -= total
    order = Order(
        customer_id=wallet.customer_id,
        order_number="ORD-" + uuid4().hex,
        order_channel="DEMO_WALLET",
        subtotal=total,
        total_amount=total,
        payment_status="PAID",
    )
    db.add(order)
    db.flush()
    for pid, p in products.items():
        p.available_stock_quantity -= lines[pid]
        db.add(
            OrderItem(
                order_id=order.order_id,
                product_id=pid,
                quantity=lines[pid],
                unit_price=p.selling_price,
                line_total=p.selling_price * lines[pid],
            )
        )
    for item in cart:
        db.delete(item)
    db.commit()
    return dict(
        demo=True,
        order_id=order.order_number,
        pay_method="wallet",
        total_price=total,
        status=order.order_status,
        items_count=sum(lines.values()),
    )


def list_orders(db, user_id):
    cid = _link(db, user_id)
    orders = (
        db.query(Order).filter_by(customer_id=cid).order_by(Order.created_at.desc())
    )
    return [
        dict(
            order_id=o.order_number,
            pay_method="wallet" if o.order_channel == "DEMO_WALLET" else None,
            total_price=o.total_amount,
            status=o.order_status,
            items=[
                dict(title=p.title, price=i.unit_price, qty=i.quantity)
                for i, p in db.query(OrderItem, Product)
                .join(Product, Product.product_id == OrderItem.product_id)
                .filter(OrderItem.order_id == o.order_id)
            ],
        )
        for o in orders
    ]
