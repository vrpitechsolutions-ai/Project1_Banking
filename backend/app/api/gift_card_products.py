from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, ConfigDict
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.gift_card_products import GiftCardProduct


router = APIRouter(
    prefix="/gift-card-products",
    tags=["Gift Card Products"]
)


# -------------------------------
# Pydantic Schemas
# -------------------------------

class GiftCardProductCreate(BaseModel):
    brand_id: int
    product_name: str
    description: str
    category: str
    voucher_type: str
    rating: float | None = None
    is_active: bool = True


class GiftCardProductUpdate(BaseModel):
    brand_id: int | None = None
    product_name: str | None = None
    description: str | None = None
    category: str | None = None
    voucher_type: str | None = None
    rating: float | None = None
    is_active: bool | None = None


class GiftCardProductResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    product_id: int
    brand_id: int
    product_name: str
    description: str
    category: str
    voucher_type: str
    rating: float | None
    is_active: bool


# -------------------------------
# GET - All Products
# -------------------------------

@router.get(
    "/",
    response_model=list[GiftCardProductResponse]
)
def get_all_products(db: Session = Depends(get_db)):

    return (
        db.query(GiftCardProduct)
        .order_by(GiftCardProduct.product_id)
        .all()
    )


# -------------------------------
# GET - Product By ID
# -------------------------------

@router.get(
    "/{product_id}",
    response_model=GiftCardProductResponse
)
def get_product(
    product_id: int,
    db: Session = Depends(get_db)
):

    product = (
        db.query(GiftCardProduct)
        .filter(GiftCardProduct.product_id == product_id)
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Gift card product not found"
        )

    return product


# -------------------------------
# POST - Create Product
# -------------------------------

@router.post(
    "/",
    response_model=GiftCardProductResponse,
    status_code=status.HTTP_201_CREATED
)
def create_product(
    product_data: GiftCardProductCreate,
    db: Session = Depends(get_db)
):

    product = GiftCardProduct(
        brand_id=product_data.brand_id,
        product_name=product_data.product_name,
        description=product_data.description,
        category=product_data.category,
        voucher_type=product_data.voucher_type,
        rating=product_data.rating,
        is_active=product_data.is_active
    )

    db.add(product)
    db.commit()
    db.refresh(product)

    return product


# -------------------------------
# PUT - Update Complete Product
# -------------------------------

@router.put(
    "/{product_id}",
    response_model=GiftCardProductResponse
)
def update_product(
    product_id: int,
    product_data: GiftCardProductCreate,
    db: Session = Depends(get_db)
):

    product = (
        db.query(GiftCardProduct)
        .filter(GiftCardProduct.product_id == product_id)
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Gift card product not found"
        )

    for field, value in product_data.model_dump().items():
        setattr(product, field, value)

    db.commit()
    db.refresh(product)

    return product


# -------------------------------
# PATCH - Update Partial Product
# -------------------------------

@router.patch(
    "/{product_id}",
    response_model=GiftCardProductResponse
)
def patch_product(
    product_id: int,
    product_data: GiftCardProductUpdate,
    db: Session = Depends(get_db)
):

    product = (
        db.query(GiftCardProduct)
        .filter(GiftCardProduct.product_id == product_id)
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Gift card product not found"
        )

    update_data = product_data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(product, field, value)

    db.commit()
    db.refresh(product)

    return product


# -------------------------------
# DELETE - Delete Product
# -------------------------------

@router.delete("/{product_id}")
def delete_product(
    product_id: int,
    db: Session = Depends(get_db)
):

    product = (
        db.query(GiftCardProduct)
        .filter(GiftCardProduct.product_id == product_id)
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Gift card product not found"
        )

    db.delete(product)
    db.commit()

    return {
        "message": "Gift card product deleted successfully",
        "product_id": product_id
    }