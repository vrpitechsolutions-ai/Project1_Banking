from decimal import Decimal
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.gift_card_discounts import GiftCardDiscount


router = APIRouter(
    prefix="/gift-card-discounts",
    tags=["Gift Card Discounts"]
)


# Request schema
class GiftCardDiscountCreate(BaseModel):
    brand_id: int | None = None
    product_id: int | None = None
    discount_name: str
    discount_type: str
    discount_value: Decimal = Field(gt=0)
    minimum_purchase_amount: Decimal | None = None
    maximum_discount_amount: Decimal | None = None
    coupon_code: str | None = None
    valid_from: datetime | None = None
    valid_until: datetime | None = None
    is_active: bool = True


# Response schema
class GiftCardDiscountResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    discount_id: int
    brand_id: int | None
    product_id: int | None
    discount_name: str
    discount_type: str
    discount_value: Decimal
    minimum_purchase_amount: Decimal | None
    maximum_discount_amount: Decimal | None
    coupon_code: str | None
    valid_from: datetime | None
    valid_until: datetime | None
    is_active: bool
    created_at: datetime


# GET all discounts
@router.get("/", response_model=list[GiftCardDiscountResponse])
def get_all_discounts(db: Session = Depends(get_db)):
    return (
        db.query(GiftCardDiscount)
        .order_by(GiftCardDiscount.discount_id)
        .all()
    )


# GET discount by ID
@router.get("/{discount_id}", response_model=GiftCardDiscountResponse)
def get_discount_by_id(
    discount_id: int,
    db: Session = Depends(get_db)
):
    discount = db.query(GiftCardDiscount).filter(
        GiftCardDiscount.discount_id == discount_id
    ).first()

    if discount is None:
        raise HTTPException(
            status_code=404,
            detail="Gift card discount not found"
        )

    return discount


# POST create discount
@router.post("/", response_model=GiftCardDiscountResponse, status_code=201)
def create_discount(
    data: GiftCardDiscountCreate,
    db: Session = Depends(get_db)
):
    if data.valid_from and data.valid_until:
        if data.valid_until <= data.valid_from:
            raise HTTPException(
                status_code=400,
                detail="valid_until must be later than valid_from"
            )

    discount = GiftCardDiscount(**data.model_dump())

    db.add(discount)
    db.commit()
    db.refresh(discount)

    return discount