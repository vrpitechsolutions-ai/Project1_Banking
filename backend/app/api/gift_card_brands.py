from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.gift_card_brands import GiftCardBrand

router = APIRouter(
    prefix="/gift-card-brands",
    tags=["Gift Card Brands"]
)


@router.get("/")
def get_all_brands(db: Session = Depends(get_db)):
    return (
        db.query(GiftCardBrand)
        .order_by(GiftCardBrand.brand_id)
        .all()
    )


@router.get("/{brand_id}")
def get_brand(brand_id: int, db: Session = Depends(get_db)):
    brand = db.query(GiftCardBrand).filter(
        GiftCardBrand.brand_id == brand_id
    ).first()

    if not brand:
        raise HTTPException(
            status_code=404,
            detail="Gift card brand not found"
        )

    return brand