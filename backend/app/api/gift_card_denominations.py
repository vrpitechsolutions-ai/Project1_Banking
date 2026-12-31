from datetime import datetime
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, ConfigDict
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.gift_card_denominations import GiftCardDenomination


router = APIRouter(
    prefix="/gift-card-denominations",
    tags=["Gift Card Denominations"]
)


# -------------------------------
# PYDANTIC SCHEMAS
# -------------------------------

class DenominationCreate(BaseModel):
    product_id: int
    denomination_amount: Decimal
    is_custom_amount_allowed: bool = False
    minimum_amount: Decimal | None = None
    maximum_amount: Decimal | None = None
    is_active: bool = True


class DenominationUpdate(BaseModel):
    product_id: int | None = None
    denomination_amount: Decimal | None = None
    is_custom_amount_allowed: bool | None = None
    minimum_amount: Decimal | None = None
    maximum_amount: Decimal | None = None
    is_active: bool | None = None


class DenominationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    denomination_id: int
    product_id: int
    denomination_amount: Decimal
    is_custom_amount_allowed: bool
    minimum_amount: Decimal | None
    maximum_amount: Decimal | None
    is_active: bool
    created_at: datetime


# -------------------------------
# GET ALL DENOMINATIONS
# -------------------------------

@router.get("/", response_model=list[DenominationResponse])
def get_all_denominations(db: Session = Depends(get_db)):

    return (
        db.query(GiftCardDenomination)
        .order_by(GiftCardDenomination.denomination_id)
        .all()
    )


# -------------------------------
# GET DENOMINATION BY ID
# -------------------------------

@router.get("/{denomination_id}", response_model=DenominationResponse)
def get_denomination(
    denomination_id: int,
    db: Session = Depends(get_db)
):

    denomination = (
        db.query(GiftCardDenomination)
        .filter(
            GiftCardDenomination.denomination_id == denomination_id
        )
        .first()
    )

    if not denomination:
        raise HTTPException(
            status_code=404,
            detail="Gift card denomination not found"
        )

    return denomination


# -------------------------------
# POST - CREATE DENOMINATION
# -------------------------------

@router.post(
    "/",
    response_model=DenominationResponse,
    status_code=status.HTTP_201_CREATED
)
def create_denomination(
    data: DenominationCreate,
    db: Session = Depends(get_db)
):

    denomination = GiftCardDenomination(**data.model_dump())

    try:
        db.add(denomination)
        db.commit()
        db.refresh(denomination)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=400,
            detail="Invalid product ID or denomination data"
        )

    return denomination


# -------------------------------
# PUT - UPDATE COMPLETE DENOMINATION
# -------------------------------

@router.put(
    "/{denomination_id}",
    response_model=DenominationResponse
)
def update_denomination(
    denomination_id: int,
    data: DenominationCreate,
    db: Session = Depends(get_db)
):

    denomination = (
        db.query(GiftCardDenomination)
        .filter(
            GiftCardDenomination.denomination_id == denomination_id
        )
        .first()
    )

    if not denomination:
        raise HTTPException(
            status_code=404,
            detail="Gift card denomination not found"
        )

    for field, value in data.model_dump().items():
        setattr(denomination, field, value)

    try:
        db.commit()
        db.refresh(denomination)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=400,
            detail="Invalid product ID or denomination data"
        )

    return denomination


# -------------------------------
# PATCH - PARTIAL UPDATE
# -------------------------------

@router.patch(
    "/{denomination_id}",
    response_model=DenominationResponse
)
def patch_denomination(
    denomination_id: int,
    data: DenominationUpdate,
    db: Session = Depends(get_db)
):

    denomination = (
        db.query(GiftCardDenomination)
        .filter(
            GiftCardDenomination.denomination_id == denomination_id
        )
        .first()
    )

    if not denomination:
        raise HTTPException(
            status_code=404,
            detail="Gift card denomination not found"
        )

    update_data = data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(denomination, field, value)

    try:
        db.commit()
        db.refresh(denomination)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=400,
            detail="Invalid product ID or denomination data"
        )

    return denomination


# -------------------------------
# DELETE - DELETE DENOMINATION
# -------------------------------

@router.delete("/{denomination_id}")
def delete_denomination(
    denomination_id: int,
    db: Session = Depends(get_db)
):

    denomination = (
        db.query(GiftCardDenomination)
        .filter(
            GiftCardDenomination.denomination_id == denomination_id
        )
        .first()
    )

    if not denomination:
        raise HTTPException(
            status_code=404,
            detail="Gift card denomination not found"
        )

    try:
        db.delete(denomination)
        db.commit()

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Cannot delete denomination because it is used by another record"
        )

    return {
        "message": "Gift card denomination deleted successfully",
        "denomination_id": denomination_id
    }