from datetime import datetime
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.gift_card_bulk_orders import GiftCardBulkOrder


router = APIRouter(
    prefix="/gift-card-bulk-orders",
    tags=["Gift Card Bulk Orders"],
)


# CREATE REQUEST SCHEMA
class BulkOrderCreate(BaseModel):
    customer_id: int
    company_name: str = Field(min_length=1, max_length=150)
    contact_person: str = Field(min_length=1, max_length=150)
    contact_email: str = Field(min_length=1, max_length=150)
    contact_mobile: str = Field(min_length=1, max_length=15)
    expected_quantity: int = Field(gt=0)
    branding_required: bool = False
    gst_invoice_required: bool = True
    additional_rebate: Decimal | None = None
    estimated_total_amount: Decimal | None = None


# UPDATE REQUEST SCHEMA
class BulkOrderUpdate(BaseModel):
    company_name: str | None = Field(default=None, min_length=1, max_length=150)
    contact_person: str | None = Field(default=None, min_length=1, max_length=150)
    contact_email: str | None = Field(default=None, min_length=1, max_length=150)
    contact_mobile: str | None = Field(default=None, min_length=1, max_length=15)
    expected_quantity: int | None = Field(default=None, gt=0)
    branding_required: bool | None = None
    gst_invoice_required: bool | None = None
    additional_rebate: Decimal | None = None
    estimated_total_amount: Decimal | None = None
    order_status: str | None = Field(default=None, min_length=1, max_length=30)


# RESPONSE SCHEMA
class BulkOrderResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    bulk_order_id: int
    customer_id: int
    company_name: str
    contact_person: str
    contact_email: str
    contact_mobile: str
    expected_quantity: int
    branding_required: bool
    gst_invoice_required: bool
    additional_rebate: Decimal | None
    estimated_total_amount: Decimal | None
    order_status: str
    created_at: datetime


# GET ALL BULK ORDERS
@router.get("/", response_model=list[BulkOrderResponse])
def get_all_bulk_orders(db: Session = Depends(get_db)):
    return (
        db.query(GiftCardBulkOrder)
        .order_by(GiftCardBulkOrder.bulk_order_id)
        .all()
    )


# GET BULK ORDER BY ID
@router.get("/{bulk_order_id}", response_model=BulkOrderResponse)
def get_bulk_order(
    bulk_order_id: int,
    db: Session = Depends(get_db),
):
    order = (
        db.query(GiftCardBulkOrder)
        .filter(GiftCardBulkOrder.bulk_order_id == bulk_order_id)
        .first()
    )

    if order is None:
        raise HTTPException(
            status_code=404,
            detail="Bulk order not found",
        )

    return order


# CREATE BULK ORDER
@router.post(
    "/",
    response_model=BulkOrderResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_bulk_order(
    data: BulkOrderCreate,
    db: Session = Depends(get_db),
):
    order = GiftCardBulkOrder(**data.model_dump())

    try:
        db.add(order)
        db.commit()
        db.refresh(order)
        return order

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Invalid customer ID or database constraint error.",
        )

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Database error while creating bulk order.",
        )


# UPDATE BULK ORDER
@router.put(
    "/{bulk_order_id}",
    response_model=BulkOrderResponse,
)
def update_bulk_order(
    bulk_order_id: int,
    data: BulkOrderUpdate,
    db: Session = Depends(get_db),
):
    order = (
        db.query(GiftCardBulkOrder)
        .filter(GiftCardBulkOrder.bulk_order_id == bulk_order_id)
        .first()
    )

    if order is None:
        raise HTTPException(
            status_code=404,
            detail="Bulk order not found",
        )

    update_data = data.model_dump(exclude_unset=True)

    non_nullable_fields = {
        "company_name",
        "contact_person",
        "contact_email",
        "contact_mobile",
        "expected_quantity",
        "branding_required",
        "gst_invoice_required",
        "order_status",
    }

    for field, value in update_data.items():
        if field in non_nullable_fields and value is None:
            raise HTTPException(
                status_code=422,
                detail=f"{field} cannot be null",
            )

        setattr(order, field, value)

    try:
        db.commit()
        db.refresh(order)
        return order

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Database error while updating bulk order.",
        )


# DELETE BULK ORDER
@router.delete("/{bulk_order_id}")
def delete_bulk_order(
    bulk_order_id: int,
    db: Session = Depends(get_db),
):
    order = (
        db.query(GiftCardBulkOrder)
        .filter(GiftCardBulkOrder.bulk_order_id == bulk_order_id)
        .first()
    )

    if order is None:
        raise HTTPException(
            status_code=404,
            detail="Bulk order not found",
        )

    try:
        db.delete(order)
        db.commit()

        return {
            "message": "Bulk order deleted successfully",
            "bulk_order_id": bulk_order_id,
        }

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Cannot delete bulk order. Check related records.",
        )