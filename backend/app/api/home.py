from fastapi import APIRouter , Depends 
from sqlalchemy.orm import Session 

from app.api.dependencies import get_current_user 
from app.db.session import get_db 
from app.models.user import User 
from app.schemas.home import(AddMoneyInput,CardAddInput,CardUpdateInput,CheckoutInput,GoldSipInput,GoldTradeInput,RepairBookInput,)

from app.services import home_services 


router = APIRouter(tags=["Home Screen & E- kart"])


@router.get("/home")
def get_home(current : tuple[User , dict]=Depends(get_current_user),db:Session = Depends(get_db),):
    user, _ = current 

    return home_services.build_home_screen(db,user)


@router.post("/home/wallet/add")
def add_wallet_money(data : AddMoneyInput , current : tuple[User , dict] = Depends(get_current_user),db: Session = Depends(get_db),):
    user,_ = current 

    return home_services.add_money(db , str(user.id) , data)





@router.post("/home/credit/activate")
def activate_credit(current : tuple[User , dict] = Depends(get_current_user),db: Session = Depends(get_db),):
    user, _ = current 

    return home_services.activate_credit(db,str(user.id))


@router.post("/home/gold/trade")
def trade_gold(data : GoldTradeInput,current : tuple[User, dict] = Depends(get_current_user),db:Session = Depends(get_db),):

    user, _ = current 

    return home_services.trade_gold(db,str(user.id),data)

@router.post("home/gold-sip/start")
def start_gold_sip(data: GoldSipInput,current : tuple[User,dict]= Depends(get_current_user),db:Session = Depends(get_db),):
    user, _ = current
    return home_services.start_gold_sip(db,str(user.id),data)


@router.post("/home/repair/book")
def book_repair(data: RepairBookInput , current :tuple[User,dict]= Depends(get_current_user),db:Session=Depends(get_db),):
    user,_ = current 

    return home_services.book_repair(db,str(user.id),data)


@router.get("/cart")
def get_cart(current : tuple[User ,dict]= Depends(get_current_user),db:Session = Depends(get_db),):
    user, _ = current 

    return home_services.get_cart_summary(db,str(user.id))

@router.post("/car/add")
def add_to_cart(data: CardAddInput , current : tuple[User,dict] = Depends(get_current_user),db:Session = Depends(get_db),):
    user , _ = current 
    return home_services.add_to_cart(db,str(user.id),data)


@router.patch("/cart/{item_id}")
def update_cart(item_id : int, data: CardUpdateInput , current : tuple[User,dict] = Depends(get_current_user),db:Session = Depends(get_db),):
    user, _ = current 

    return home_services.update_cart_item(db,str(user.id),item_id , data)



@router.delete("/cart/{item_id}")
def remove_cart(item_id : int,current : tuple[User,dict] = Depends(get_current_user),db : Session = Depends(get_db),):
    User, _ = current 

    return home_services.remove_cart_item(db,str(user.id),item_id)


@router.post("/orders/checkout")
def checkout(data : CheckoutInput , current : tuple[User,dict] = Depends(get_current_user),db:Session=Depends(get_db),):
    user,_= current

    return home_services.place_order(db,str(user.id),data)


@router.get("/orders")
def my_orders(current : tuple[User,dict]=Depends(get_current_user),db:Session = Depends(get_db),):
    user,_ = current

    return home_services.list_orders(db,str(user.id))

