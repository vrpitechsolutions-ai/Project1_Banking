from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user
from app.db.session import get_db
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

from app.services import home_services


router = APIRouter(tags=["Home Screen & E- kart"])


@router.get("/home")
def get_home(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):

    return home_services.build_home_screen(db, user)


@router.post("/home/wallet/add")
def add_wallet_money(
    data: AddMoneyInput,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):

    return home_services.add_money(db, user.user_id, data)


@router.post("/home/credit/activate")
def activate_credit(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):

    return home_services.activate_credit(db, user.user_id)


@router.post("/home/gold/trade")
def trade_gold(
    data: GoldTradeInput,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):

    return home_services.trade_gold(db, user.user_id, data)


@router.post("/home/gold-sip/start")
def start_gold_sip(
    data: GoldSipInput,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return home_services.start_gold_sip(db, user.user_id, data)


@router.post("/home/repair/book")
def book_repair(
    data: RepairBookInput,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):

    return home_services.book_repair(db, user.user_id, data)


@router.get("/cart")
def get_cart(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):

    return home_services.get_cart_summary(db, user.user_id)


@router.post("/cart/add")
@router.post("/car/add", include_in_schema=False)
def add_to_cart(
    data: CardAddInput,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return home_services.add_to_cart(db, user.user_id, data)


@router.patch("/cart/{item_id}")
def update_cart(
    item_id: int,
    data: CardUpdateInput,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):

    return home_services.update_cart_item(db, user.user_id, item_id, data)


@router.delete("/cart/{item_id}")
def remove_cart(
    item_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):

    return home_services.remove_cart_item(db, user.user_id, item_id)


@router.post("/orders/checkout")
def checkout(
    data: CheckoutInput,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):

    return home_services.place_order(db, user.user_id, data)


@router.get("/orders")
def my_orders(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):

    return home_services.list_orders(db, user.user_id)
