
from decimal import Decimal
from pydantic import BaseModel, ConfigDict, Field


class CouponApplyRequest(BaseModel):
    coupon_code: str = Field(
        min_length=3,
        max_length=50
    )


class CouponResponse(BaseModel):
    coupon_code: str
    discount_amount: Decimal
    is_active: bool

    model_config = ConfigDict(from_attributes=True)


class CouponApplyResponse(BaseModel):
    message: str
    coupon_code: str
    discount_amount: Decimal
