from datetime import datetime
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.gift_card_vouchers import GiftCardVoucher


router = APIRouter(
    prefix="/gift-card-vouchers",
    tags=["Gift Card Vouchers"]
)


# Request schema
class GiftCardVoucherCreate(BaseModel):
    order_item_id: int
    voucher_code_encrypted: str
    voucher_code_hash: str = Field(min_length=64, max_length=64)
    security_pin_encrypted: str | None = None
    voucher_value: Decimal
    valid_until: datetime | None = None


# Update schema
class GiftCardVoucherUpdate(BaseModel):
    voucher_status: str | None = None
    valid_until: datetime | None = None
    is_revealed: bool | None = None


# Response schema - sensitive fields are excluded
class GiftCardVoucherResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    voucher_id: int
    order_item_id: int
    voucher_value: Decimal
    issued_at: datetime
    valid_until: datetime | None
    voucher_status: str
    is_revealed: bool
    created_at: datetime


# GET: All vouchers
@router.get("/", response_model=list[GiftCardVoucherResponse])
def get_all_vouchers(db: Session = Depends(get_db)):
    return (
        db.query(GiftCardVoucher)
        .order_by(GiftCardVoucher.voucher_id)
        .all()
    )


# GET: Voucher by ID
@router.get("/{voucher_id}", response_model=GiftCardVoucherResponse)
def get_voucher(voucher_id: int, db: Session = Depends(get_db)):
    voucher = db.query(GiftCardVoucher).filter(
        GiftCardVoucher.voucher_id == voucher_id
    ).first()

    if not voucher:
        raise HTTPException(
            status_code=404,
            detail="Gift card voucher not found"
        )

    return voucher


# POST: Create voucher
@router.post(
    "/",
    response_model=GiftCardVoucherResponse,
    status_code=status.HTTP_201_CREATED
)
def create_voucher(
    data: GiftCardVoucherCreate,
    db: Session = Depends(get_db)
):
    voucher = GiftCardVoucher(**data.model_dump())

    try:
        db.add(voucher)
        db.commit()
        db.refresh(voucher)
        return voucher
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=400,
            detail="Could not create voucher. Check order item and duplicate hash."
        )


# PATCH: Update voucher status/details
@router.patch("/{voucher_id}", response_model=GiftCardVoucherResponse)
def update_voucher(
    voucher_id: int,
    data: GiftCardVoucherUpdate,
    db: Session = Depends(get_db)
):
    voucher = db.query(GiftCardVoucher).filter(
        GiftCardVoucher.voucher_id == voucher_id
    ).first()

    if not voucher:
        raise HTTPException(status_code=404, detail="Voucher not found")

    updates = data.model_dump(exclude_unset=True)

    if "voucher_status" in updates:
        allowed_statuses = {"ACTIVE", "REDEEMED", "EXPIRED", "CANCELLED"}
        if updates["voucher_status"] not in allowed_statuses:
            raise HTTPException(
                status_code=422,
                detail="Invalid voucher status"
            )

    for key, value in updates.items():
        setattr(voucher, key, value)

    db.commit()
    db.refresh(voucher)
    return voucher


# DELETE: Delete voucher
@router.delete("/{voucher_id}")
def delete_voucher(voucher_id: int, db: Session = Depends(get_db)):
    voucher = db.query(GiftCardVoucher).filter(
        GiftCardVoucher.voucher_id == voucher_id
    ).first()

    if not voucher:
        raise HTTPException(status_code=404, detail="Voucher not found")

    if voucher.voucher_status == "REDEEMED":
        raise HTTPException(
            status_code=409,
            detail="Redeemed vouchers cannot be deleted"
        )

    db.delete(voucher)
    db.commit()

    return {"message": "Gift card voucher deleted successfully"}