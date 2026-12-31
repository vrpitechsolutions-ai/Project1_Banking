from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.gift_card_order_items import GiftCardOrderItem

router = APIRouter(
    prefix="/gift-card-order-items",
    tags=["Gift Card Order Items"]
)


@router.get("/")
def get_all_order_items(db: Session = Depends(get_db)):
    return (
        db.query(GiftCardOrderItem)
        .order_by(GiftCardOrderItem.order_item_id)
        .all()
    )


@router.get("/{order_item_id}")
def get_order_item(
    order_item_id: int,
    db: Session = Depends(get_db)
):
    item = db.query(GiftCardOrderItem).filter(
        GiftCardOrderItem.order_item_id == order_item_id
    ).first()

    if not item:
        raise HTTPException(
            status_code=404,
            detail="Gift card order item not found"
        )

    return item


@router.post("/", status_code=status.HTTP_201_CREATED)
def create_order_item(
    data: dict,
    db: Session = Depends(get_db)
):
    required_fields = [
        "order_id",
        "product_id",
        "denomination_amount",
        "unit_price",
        "total_price"
    ]

    for field in required_fields:
        if field not in data:
            raise HTTPException(
                status_code=422,
                detail=f"{field} is required"
            )

    item = GiftCardOrderItem(
        order_id=data["order_id"],
        product_id=data["product_id"],
        denomination_id=data.get("denomination_id"),
        denomination_amount=Decimal(str(data["denomination_amount"])),
        quantity=data.get("quantity", 1),
        unit_price=Decimal(str(data["unit_price"])),
        total_price=Decimal(str(data["total_price"]))
    )

    db.add(item)
    db.commit()
    db.refresh(item)

    return item


@router.delete("/{order_item_id}")
def delete_order_item(
    order_item_id: int,
    db: Session = Depends(get_db)
):
    item = db.query(GiftCardOrderItem).filter(
        GiftCardOrderItem.order_item_id == order_item_id
    ).first()

    if not item:
        raise HTTPException(
            status_code=404,
            detail="Gift card order item not found"
        )

    db.delete(item)
    db.commit()

    return {"message": "Gift card order item deleted successfully"}