from datetime import datetime
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.gift_card_orders import GiftCardOrder


router = APIRouter(
    prefix="/gift-card-orders",
    tags=["Gift Card Orders"]
)


# --------------------------------------------------
# CREATE REQUEST SCHEMA
# --------------------------------------------------

class GiftCardOrderCreate(BaseModel):

    customer_id: int
    order_number: str = Field(min_length=1, max_length=50)

    recipient_name: str = Field(min_length=1, max_length=150)
    recipient_email: str = Field(min_length=1, max_length=150)
    recipient_mobile: str = Field(min_length=1, max_length=15)

    occasion: str | None = None
    greeting_message: str | None = None

    personalized_gifting: bool = False

    delivery_type: str
    scheduled_delivery_at: datetime | None = None

    quantity: int = Field(default=1, ge=1)

    subtotal: Decimal = Field(ge=0)
    brand_discount: Decimal = Field(default=Decimal("0"), ge=0)
    coupon_discount: Decimal = Field(default=Decimal("0"), ge=0)
    convenience_fee: Decimal = Field(default=Decimal("0"), ge=0)
    sms_fee: Decimal = Field(default=Decimal("0"), ge=0)
    total_savings: Decimal = Field(default=Decimal("0"), ge=0)

    net_payable: Decimal = Field(ge=0)

    payment_method: str

    payment_status: str = "PENDING"
    order_status: str = "PENDING"


# --------------------------------------------------
# UPDATE REQUEST SCHEMA
# --------------------------------------------------

class GiftCardOrderUpdate(BaseModel):

    recipient_name: str | None = None
    recipient_email: str | None = None
    recipient_mobile: str | None = None

    occasion: str | None = None
    greeting_message: str | None = None

    personalized_gifting: bool | None = None

    delivery_type: str | None = None
    scheduled_delivery_at: datetime | None = None

    quantity: int | None = Field(default=None, ge=1)

    payment_method: str | None = None
    payment_status: str | None = None
    order_status: str | None = None


# --------------------------------------------------
# RESPONSE SCHEMA
# --------------------------------------------------

class GiftCardOrderResponse(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    order_id: int
    customer_id: int
    order_number: str

    recipient_name: str
    recipient_email: str
    recipient_mobile: str

    occasion: str | None
    greeting_message: str | None

    personalized_gifting: bool

    delivery_type: str
    scheduled_delivery_at: datetime | None

    quantity: int

    subtotal: Decimal
    brand_discount: Decimal
    coupon_discount: Decimal
    convenience_fee: Decimal
    sms_fee: Decimal
    total_savings: Decimal

    net_payable: Decimal

    payment_method: str
    payment_status: str
    order_status: str

    created_at: datetime


# --------------------------------------------------
# GET ALL ORDERS
# --------------------------------------------------

@router.get(
    "/",
    response_model=list[GiftCardOrderResponse]
)
def get_all_orders(db: Session = Depends(get_db)):

    return (
        db.query(GiftCardOrder)
        .order_by(GiftCardOrder.order_id)
        .all()
    )


# --------------------------------------------------
# GET ORDER BY ID
# --------------------------------------------------

@router.get(
    "/{order_id}",
    response_model=GiftCardOrderResponse
)
def get_order(
    order_id: int,
    db: Session = Depends(get_db)
):

    order = db.query(GiftCardOrder).filter(
        GiftCardOrder.order_id == order_id
    ).first()

    if order is None:
        raise HTTPException(
            status_code=404,
            detail="Gift card order not found"
        )

    return order


# --------------------------------------------------
# CREATE ORDER
# --------------------------------------------------

@router.post(
    "/",
    response_model=GiftCardOrderResponse,
    status_code=status.HTTP_201_CREATED
)
def create_order(
    data: GiftCardOrderCreate,
    db: Session = Depends(get_db)
):

    order = GiftCardOrder(**data.model_dump())

    try:
        db.add(order)
        db.commit()
        db.refresh(order)

        return order

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Order number already exists or customer ID is invalid."
        )

    except SQLAlchemyError:
        db.rollback()

        raise HTTPException(
            status_code=400,
            detail="Could not create gift card order."
        )


# --------------------------------------------------
# UPDATE ORDER
# --------------------------------------------------

@router.patch(
    "/{order_id}",
    response_model=GiftCardOrderResponse
)
def update_order(
    order_id: int,
    data: GiftCardOrderUpdate,
    db: Session = Depends(get_db)
):

    order = db.query(GiftCardOrder).filter(
        GiftCardOrder.order_id == order_id
    ).first()

    if order is None:
        raise HTTPException(
            status_code=404,
            detail="Gift card order not found"
        )

    updates = data.model_dump(exclude_unset=True)

    non_nullable_fields = {
        "recipient_name",
        "recipient_email",
        "recipient_mobile",
        "personalized_gifting",
        "delivery_type",
        "quantity",
        "payment_method",
        "payment_status",
        "order_status"
    }

    for key, value in updates.items():

        if key in non_nullable_fields and value is None:
            raise HTTPException(
                status_code=422,
                detail=f"{key} cannot be null"
            )

        setattr(order, key, value)

    try:
        db.commit()
        db.refresh(order)

        return order

    except SQLAlchemyError:
        db.rollback()

        raise HTTPException(
            status_code=400,
            detail="Could not update gift card order"
        )


# --------------------------------------------------
# DELETE ORDER
# --------------------------------------------------

@router.delete("/{order_id}")
def delete_order(
    order_id: int,
    db: Session = Depends(get_db)
):

    order = db.query(GiftCardOrder).filter(
        GiftCardOrder.order_id == order_id
    ).first()

    if order is None:
        raise HTTPException(
            status_code=404,
            detail="Gift card order not found"
        )

    try:
        db.delete(order)
        db.commit()

        return {
            "message": "Gift card order deleted successfully"
        }

    except SQLAlchemyError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Cannot delete order. Check related order items and deliveries."
        )