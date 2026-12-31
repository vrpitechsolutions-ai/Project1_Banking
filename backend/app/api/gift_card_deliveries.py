from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.gift_card_deliveries import GiftCardDelivery
from app.models.gift_card_orders import GiftCardOrder


router = APIRouter(
    prefix="/gift-card-deliveries",
    tags=["Gift Card Deliveries"]
)


# 1. CREATE REQUEST SCHEMA
class GiftCardDeliveryCreate(BaseModel):
    order_id: int
    delivery_method: str = Field(min_length=1, max_length=50)
    recipient_email: str | None = None
    recipient_mobile: str | None = None
    scheduled_delivery_at: datetime | None = None
    email_delivery_status: str = "PENDING"
    sms_delivery_status: str = "PENDING"
    delivered_at: datetime | None = None
    retry_count: int = Field(default=0, ge=0)
    last_error_message: str | None = None


# 2. UPDATE REQUEST SCHEMA
class GiftCardDeliveryUpdate(BaseModel):
    delivery_method: str | None = None
    recipient_email: str | None = None
    recipient_mobile: str | None = None
    scheduled_delivery_at: datetime | None = None
    email_delivery_status: str | None = None
    sms_delivery_status: str | None = None
    delivered_at: datetime | None = None
    retry_count: int | None = Field(default=None, ge=0)
    last_error_message: str | None = None


# 3. RESPONSE SCHEMA
class GiftCardDeliveryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    delivery_id: int
    order_id: int
    delivery_method: str
    recipient_email: str | None
    recipient_mobile: str | None
    scheduled_delivery_at: datetime | None
    email_delivery_status: str
    sms_delivery_status: str
    delivered_at: datetime | None
    retry_count: int
    last_error_message: str | None
    created_at: datetime


# 4. GET ALL DELIVERIES
@router.get("/", response_model=list[GiftCardDeliveryResponse])
def get_all_deliveries(
    db: Session = Depends(get_db)
):
    return (
        db.query(GiftCardDelivery)
        .order_by(GiftCardDelivery.delivery_id)
        .all()
    )


# 5. GET DELIVERY BY ID
@router.get("/{delivery_id}", response_model=GiftCardDeliveryResponse)
def get_delivery_by_id(
    delivery_id: int,
    db: Session = Depends(get_db)
):
    delivery = db.query(GiftCardDelivery).filter(
        GiftCardDelivery.delivery_id == delivery_id
    ).first()

    if delivery is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Gift card delivery not found"
        )

    return delivery


# 6. CREATE DELIVERY
@router.post(
    "/",
    response_model=GiftCardDeliveryResponse,
    status_code=status.HTTP_201_CREATED
)
def create_delivery(
    data: GiftCardDeliveryCreate,
    db: Session = Depends(get_db)
):
    order = db.query(GiftCardOrder).filter(
        GiftCardOrder.order_id == data.order_id
    ).first()

    if order is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Gift card order not found"
        )

    delivery = GiftCardDelivery(**data.model_dump())

    try:
        db.add(delivery)
        db.commit()
        db.refresh(delivery)
        return delivery

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Could not create gift card delivery. Check database fields and values."
        )


# 7. UPDATE DELIVERY
@router.patch(
    "/{delivery_id}",
    response_model=GiftCardDeliveryResponse
)
def update_delivery(
    delivery_id: int,
    data: GiftCardDeliveryUpdate,
    db: Session = Depends(get_db)
):
    delivery = db.query(GiftCardDelivery).filter(
        GiftCardDelivery.delivery_id == delivery_id
    ).first()

    if delivery is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Gift card delivery not found"
        )

    updates = data.model_dump(exclude_unset=True)

    if not updates:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please provide at least one field to update"
        )

    for key, value in updates.items():
        setattr(delivery, key, value)

    try:
        db.commit()
        db.refresh(delivery)
        return delivery

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Could not update gift card delivery"
        )


# 8. DELETE DELIVERY
@router.delete("/{delivery_id}")
def delete_delivery(
    delivery_id: int,
    db: Session = Depends(get_db)
):
    delivery = db.query(GiftCardDelivery).filter(
        GiftCardDelivery.delivery_id == delivery_id
    ).first()

    if delivery is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Gift card delivery not found"
        )

    db.delete(delivery)
    db.commit()

    return {
        "message": "Gift card delivery deleted successfully"
    }