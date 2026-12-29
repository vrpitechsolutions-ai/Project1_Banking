from typing import Literal
from pydantic import BaseModel, Field, FutureDatetime


class AddMoneyInput(BaseModel):
    amount: float = Field(..., gt=0, le=500000)


class GoldTradeInput(BaseModel):
    action: Literal["buy", "sell"]
    amount: float = Field(..., gt=0, le=500000)


class GoldSipInput(BaseModel):
    daily_amount: float = Field(..., ge=10, le=500000)


class CardAddInput(BaseModel):
    product_id: str
    qty: int = Field(default=1, ge=1, le=20)


class CardUpdateInput(BaseModel):
    qty: int = Field(..., ge=0, le=20)


class CheckoutInput(BaseModel):
    pay_method: Literal["wallet", "emi", "card"] = "wallet"
    product_id: str | None = None
    qty: int = Field(default=1, ge=1, le=20)


class RepairBookInput(BaseModel):
    scheduled_at: FutureDatetime
    appliance: str = Field(..., min_length=2, max_length=80)
    address: str = Field(..., min_length=5, max_length=200)
