import uuid 
from fastapi import HTTPException 
from sqlalchemy.orm import Session 

from app.models.home import (
    CartItem,
    GoldSip,
    Order,
    OrderItem,
    Product,
    PromoBanner,
    RepairBooking,
    ServiceCard,
    Wallet,
    WealthOffer,
)

from app.models.user import User 

from app.schemas.home import (
    AddMoneyInput,
    CardAddInput,
    CardUpdateInput,
    CheckoutInput,
    GoldSipInput,
    GoldTradeInput,
    RepairBookInput,
)

def seed_home_data(db:Session) -> None:
    if db.query(ServiceCard).count() == 0 :
        services = [
            ServiceCard(title = "Send money (UPI)",subtitle= "To contact or UPI ID",icon_name = "send",sort_order = 1),
            ServiceCard(title = "Scan Any QR",subtitle="Instant Merchant Pay",icon_name = "qr",sort_order = 2),
            ServiceCard(title = "utility Bill", subtitle = "Electricity,Fastag,Gas",icon_name = "receipt",sort_order = 3),
            ServiceCard(title = "Instant Loans", subtitle = "Up to 5 lakhs",icon_name = "wallet",sort_order = 4),
            ServiceCard(title = "Fixed Deposit", subtitle = "Up to 8.5% p.a",icon_name = "Landmark",sort_order = 5),
            ServiceCard(title = "Insurance", subtitle = "Health & Life from 49",icon_name = "Shield",sort_order = 6),
            ServiceCard(title = "Mutual Funds", subtitle = "Start SIP at 100",icon_name = "trending_up",sort_order = 7),
        ]
        db.add_all(services)
    if db.query(PromoBanner).count() == 0:
        db.add(
            PromoBanner(
                tag = "MEGA FESTIVE MAHOTSAV",
                valid_text = "Valid till 30 January",
                title = "Double Dhamaka:Mega E-Commerse Deals + Instant Rupay Cashbacks!",
                description = "Get up to 70%  off on top electronics,smartphones,and households essentials,Plus,earn an additonal flat 750 instant cashback with Bharat pay UPI",
                combo_title = "Smart LED TV 55",
                combo_price = 29999,
                combo_mrp = 54999,
                combo_emi_text = "EMI starts at 2,500/mo with 0% Downpayment",
            )
        )
    if db.query(Product).count() == 0:
        products = [
            Products(
                id = "Prod_boat_max",
                category = "AUDIO 7 ELECTRONICS",
                title = "boAt Airdopes pro max wireless",
                details = "50h Playtime,Quad Mics with ENx tech",
                badge = "63% OFF",
                price = 1299,
                mrp = 3499,
                rating = 4.5,
                reviews_text = "18.2k",
                delivery_text = "Free Express Delivery by Tommorrow,5Pm",
                button_text = "Buy with 1-Clck",
                image_url = "image/boat-airdopes.jpg",
            ),
            Product(
                id = "prod_samsung_5g",
                category = "MOBILES 77 TABLETS",
                title = "Samsung Galaxy 5g (8GB/128GB)",
                details = "50MP OIS Camera, Super AMOLED DISPLAY",
                badge = "FESTIVE DEAL",
                price = 164999,
                mrp = 22999,
                rating = 4.7,
                reviews_text = "42.5k",
                delivery_text = "No Cost EMI from 1,375/mo with Bhart Pay",
                button_text = "Buy with EMI",
                image_url ="/images/samsung-5g.jpg",
            ),
            Product(
                id = "prod_havels_kettle",
                category = "HOME && KITECHEN",
                title = "Havels 1.8L stainless Steel Kettle",
                details = "Auto Shut-off,1500w Fast Boil technology",
                badge = "52% OFF",
                price = 899,
                mrp = 1895,
                rating = 4.3,
                reviews_text = "8.1k",
                delivery_text = "1 Year National ON-site Waranty",
                button_text = "1-Click Buy",
                image_url ="/images/havels-kettle.jpg",

            ),
            Product(
                id = "prod_prestige_pan",
                category = "KITECHEN & DINNING",
                title = "Prestige Omega Deluxe Induction 3-pc Set",
                details = "Durable Graite Finish,Gas & Induction Freindly",
                badge = "40% OFF",
                price = 2199,
                mrp = 3680,
                rating = 4.6,
                reviews_text = "14.9k",
                delivery_text = "Free 2-Day Delivery across India",
                button_text = "1-Click Buy",
                image_url ="/images/prestige-set.jpg",
            ),
        ]    
        db.add_all(products)

    if db.query(WealthOffer).count() == 0:
        offers = [
            WealthOffer(
                id= "offer_loan",
                kind = "loan",
                badge = "PRE-APPROVED OFFER",
                title = "Personal Cash Loan",
                highlight_value = "2,50,000",
                note_line_1 = "Monthly EMI:4,120/month",
                note_line_2 = "Intrest Rate:10.49% p.a | Disbursal < 3 Minutes",
                button_text = "Claim Instant Loan",

            ),
             WealthOffer(
                id= "offer_fd",
                kind = "fd",
                badge = "HIGH-YIELD SAVINGS",
                title = "Bank Fixed Deposites",
                highlight_value = "8.50% p.a (General) | 9.50% p.a (Senior)",
                note_line_1 = "Partnered with SBI,HDFC Bank,ICICI && Shivalik SFB",
                note_line_2 = "DICGC Insured 5lakhs. Open in 60 seconds",
                button_text = "Calculate Returns & Invest",
             ),
              WealthOffer(
                  
                 id= "offe_gold_sip",
                 kind = "gold_sip",
                 badge = "24k 99.9% PURE",
                 title = "Start gold SIP",
                 highlight_value = "100 | 500 |1,000",
                 note_line_1 = "MMTC_PAMP Certified digital gold",
                 note_line_2 = "Start daily wealth accumulation from 10",
                 button_text = "start Daily AutoPay SIP",
             ),                                 
        ]
        db.add_all(offers)
    db.commit()    

def get_or_create_wallet(db:Session , user_id : str) ->Wallet :
    wallet = db.query(Wallet).filter(Wallet.user_id == user_id).first()
    if not wallet:
        wallet = Wallet(user_id = user_id)
        db.add(wallet)
        db.commit()
        db.refresh(wallet)
    return wallet 


def get_cart_summary(db:Session,user_id:str)->dict:
    rows = (
        db.query(CartItem , Product).join(Product,CartItem.product_id == Product.id).filter(CartItem.user_id == user_id).all()
    )

    items = []
    total_qty = 0 
    total_price = 0.0 
    total_mrp = 0.0 

    for cart_item,product in rows:
        line_price = product.price * cart_item.qty
        line_mrp =product.mrp * cart_item.qty 
        total_qty += cart_item.qty 
        total_price += line_price 
        total += line_mrp 

        items.append(
            {
                "id" : cart_item.id,
                "product_id":product.id,
                "title" :product.title,
                "image_url" : product.image_url,
                "price" : product.price,
                "mrp" : product.mrp,
                "qty" : cart_item.qty,
                "line_total" : round(line_price,2),
            }
        )
    return {
        "items" : items,
        "total_items" : total_qty,
        "total_mrp" : round(total_mrp,2),
        "total_price" : round(total_price,2),
        "total_saved" : round(total_mrp - total_price,2),
    }    


def build_home_screen(db:Session,user:User)->dict:
    wallet = get_or_create_wallet(db,str(user.id))
    cart = get_cart_summary(db,str(user.id))
    services = (db.query(ServiceCard).filter(ServiceCard.is_active.is_(True)).order_by(ServiceCard.sort_order).all())
    banner = db.query(PromoBanner).filter(PromoBanner.is_active.is_(True)).first()
    products = db.query(Product).filter(Product.is_active.is_(True)).all()
    offers = db.query(WealthOffer).filter(WealthOffer.is_active.is_(True)).all()

    return{
        "user":{
            "id" : str(user.id),
            "name" : user.name,
            "greeting" : f"Namaste,{user.name}",
            "kyc_status" : "Verified KYC",
            "delivery_city" : wallet.delivery_city,
        },
        "cart_count" : cart["total_items"],
        "top_cards" : {
            "wallet" : {
                "title" : "Bharat Pay Wallet",
                "balance" : round(wallet.balance,2),
                "note" : "Pre-verified Bank KYC"
            },
            "autopay":{
                "title" : "RUpay UPI Autopay",
                "active_mandates" : wallet.active_mandates,
                "next_run" : f"Next run:{wallet.next_mandate_date} (${int(wallet.next_mandate_amount)})",
            },
            "credit": {
                "title" : "pre-Approved Credit",
                "limit" : round(wallet.credit_limit,2),
                "is_active" : wallet.credit_active ,
                "note" : "0% Intrest for 30 days",
            },
            "gold_valut" : {
                "title" : "Bhart Gold valut(24k)",
                "grams" : round(wallet.gold_grams,4),
                "live_rate" : wallet.gold_rate,
                "change_pct" : wallet.gold_change_pct,
            },
        },
        "services" : [
            {
                "id" : s.id,
                "title" : s.title,
                "subtitle" : s.subtitle,
                "icon_name" : s.icon_name ,
            }
            for s in services
        ],
        "promo_banner" : None 
        if not banner
        else {
            "tag" : banner.tag,
            "valid_text" : banner.valid_text,
            "title" : banner.title,
            "description" : banner.description ,
            "combo" : {
                "title" : banner.combo_title,
                "price" : banner.combo_price,
                "mrp" : banner.combo_mrp ,
                "emi_text" : banner.combo_emi_text,
            },
        },
        "products" : [
            {
                "id" : p.id,
                "category" : p.category,
                "title" : p.title,
                "details" : p.details,
                "badge" : p.badge,
                "price" : p.price,
                "mrp" : p.mrp,
                "save_amount" : round(p.mrp - p.price,2),
                "rating" : p.rating,
                "reviews_text" : p.reviews_text,
                "delivery_text" : p.delivery_text,
                "button_text" : p.button_text,
                "image_url" : p.image_url ,
                "stock" : p.stock,
            }
            for p in products 
        ],
        "wealth_hub" : [
            {
                "id" : o.id ,
                "kind" : o.kind ,
                "badge" : o.badge,
                "title" : o.title,
                "highlight_value" : o.highlight_value,
                "note_line_1" : o.note_line_1,
                "note_line_2" : o.note_line_2,
                "button_text" : o.button_text,
            }
            for o in offers 
        ],
        "repair_services" : {
            "title" : "Doorstep Appliances Repair & Services",
            "subtitle" : "Verified technicians at your home within 2 hours. 30-days service guarantee.",
            "button_text" : "Book service Now",
        },
    }


def add_money(db:Session , user_id:str , data: AddMoneyInput)->dict:
    wallet = db.query(Wallet).filter(Wallet.user_id == user_id).with_for_update().first()
    if not wallet:
        wallet = get_or_create_wallet(db,user_id)

    wallet.balance = round(wallet.balance + data.amount,2)    
    db.commit()
    db.refresh(wallet)
    return {"message" : "money added to wallet","balance":wallet.balance}


def activate_credit(db: Session,user_id:str)->dict:
    wallet = get_or_create_wallet(db,user_id)
    wallet.credit_active = True 
    db.commit()
    db.refresh(wallet)
    return {
        "message" : "Pre-Approved Credit activated",
        "credit_limit" : wallet.credit_limit, "credit_active" : True 
    }


def trade_gold(db:Session , user_id : str,data:GoldTradeInput)-> dict:
    wallet = db.query(Wallet).filter(Wallet.user_id == user_id).with_for_update().first()
    if not wallet:
        wallet = get_or_create_wallet(db , user_id)

    grams = round(data.amount / wallet.gold_rate,4)    

    if data.action == "buy":
        if wallet.balance < data.amount:
            raise HTTPException(
                status_code=400,
                detail="Not enough wallet balance to buy gold."
            )
        wallet.balance = round(wallet.balance - data.amount , 2)

        wallet.gold_grams = round(wallet.gold_grams + grams , 4)
    else:
        if wallet.gold_grams < grams:
            raise HTTPException(
                status_code=400,
                detail="Not enough gold grams to sell."
            )    
        wallet.gold_grams = round(wallet.gold_grams - grams , 4)
        wallet.balance = round(wallet.balance + data.amount , 2)

    db.commit()    
    db.refresh(wallet)
    return {
        "action" : data.action,
        "traded_grams" : grams,
        "gold_grams" : wallet.gold_grams,
        "wallet_balance" : wallet.balance,
    }


def start_gold_sip(db : Session , user_id : str , data : GoldSipInput) -> dict:
    sip = GoldSip(user_id = user_id, daily_amount=data.daily_amount,status="active")
    db.add(sip)
    wallet = get_or_create_wallet(db , user_id)
    wallet.active_mandates += 1 
    db.commit()
    db.refresh(sip)

    return {"sip_id":sip.id , "daily_amount":sip.daily_amount , "status":sip.status}

def book_repair(db: Session , user_id:str , data: RepairBookInput)-> dict:
    booking = RepairBooking(user_id = user_id, appliance = data.appliance.strip(),
                            address = data.address.strip())

    db.add(booking)
    db.commit()
    db.refresh(booking)

    return {
        "booking_id" : booking.id,
        "appliace" : booking.appliance,
        "status" : booking.status,

    }


def add_to_cart(db : Session , user_id : str, data:CardAddInput)-> dict:
    product = db.query(Product).filter(Product.id == data.product_id,
                                       Product.is_active.is_(True)).first()

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    item = (
        db.query(CartItem).filter(CartItem.user_id == user_id , CartItem.product_id == data.product_id).first()

    )

    if item:
        new_qty = item.qty + data.qty
        if new_qty > 20:
            raise HTTPException(
                status_code=400,
                detail="Maximum 20 items allowed per product."
            )

        item.qty = new_qty 
    else:
        db.add(CartItem(user_id = user_id , product_id = data.product_id , qty= data.qty))    
    db.commit()
    return get_cart_summary(db , user_id)

def update_cart_item(db : Session , user_id : str , item_id : int , data: CardUpdateInput)-> dict:
    item = db.query(CartItem).filter(CartItem.id == item_id , CartItem.user_id == user_id).first()

    if not item:
        raise HTTPException(
            status_code=404,
            detail="Cart Item not found,"
        )

    if data.qty == 0:
        db.delete(item)
    else:
        item.qty = data.qty 
    db.commit()        

    return get_cart_summary(db , user_id)


def remove_cart_item(db: Session ,user_id : str , item_id : int) -> dict:
    item = db.query(CartItem).filter(CartItem.id == item_id , CartItem.user_id == user_id).first()

    if not item:
        raise HTTPException(
            status_code=404,
            detail="Cart item not found."
        )

    db.delete(item)
    db.commit()

    return get_cart_summary(db, user_id)

def place_order(db : Session , user_id : str , data:CheckoutInput)->dict:
    order_lines = []
    clear_cart = False 

    if data.product_id:

        product = db.query(Product).filter(Product.id == data.product_id , Product.is_active.is_(True)).first()

        if not product:
            raise HTTPException(
                status_code=404,
                detail="Product not found."
            )

        order_lines.append((product,data.qty))
    else:
        rows = (
            db.query(CartItem , Product).join(Product,CartItem.product_id == Product.id).filter(CartItem.user_id == user_id).all()
        )    

        if not rows:
            raise HTTPException(
                status_code=400,
                detail="Your cart is empty."
            )

        order_lines = [(product , cart_item.qty)for cart_item,product in rows]

        clear_cart = True 

    total_price = round(sum(product.price * qty for product, qty in order_lines),2)    


    if data.pay_method == "wallet":
        wallet = db.query(Wallet).filter(Wallet.user_id == user_id).with_for_update().first()

        if not wallet:
            wallet = get_or_create_wallet(db , user_id)

            if wallet.balance < total_price:
                raise HTTPException(
                    status_code=400,
                    detail="Not enough wallet balance."
                )

            wallet.balance = round(wallet.balance - total_price,2)

        order = Order(
            id = f"ORD- {uuid.uuid4().hex[:8].upper()}",
            user_id = user_id,
            pay_method = data.pay_method ,
            total_price = total_price,
            status = "Placed",
        )    

        db.add(order)



        for product , qty in order_lines:
            db.add(
                OrderItem(
                    order_id = order.id,
                    product_id = product.id,
                    product_title = product.title,
                    unit_price = product.price,
                    qty = qty,
                )
            )

        if clear_cart:
            db.query(CartItem).filter(CartItem.user_id == user_id).delete()

            db.commit()
            db.refresh(order)

        return {
            "order_id" : order.id,
            "pay_method" : order.pay_method,
            "total_price" : order.total_price ,
            "status" : order.status ,
            "items_count" : sum(qty for _, qty in order_lines),
        }

def list_orders(db: Session , user_id : str)-> list[dict]:
    orders = db.query(Order).filter(Order.user_id == user_id).order_by(Order.created_at.desc()).all()

    replay = []
    for order in orders:
        items = db.query(OrderItem).filter(OrderItem.order_id == order.id).all()
        replay.append(
            {
                "order-id" : order.id,
                "pay_method" : order_pay_method ,
                "total_price" : order.total_price, 
                "status" : order.status ,
                "items" : [
                    {"tittle" : i.product_title , "price" : i.unit_price, "qty": i.qty}

                    for i in items
                ],
            }
        )
    return replay 
    

        