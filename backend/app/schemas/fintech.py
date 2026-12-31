from datetime import datetime
from decimal import Decimal
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


# 1. Bharat Pay Wallet
class WalletResponse(BaseModel):
    available_balance: Decimal = Field(ge=0)
    currency: str = "INR"
    kyc_status: str

    model_config = ConfigDict(from_attributes=True)


# 2. Pre-Approved Credit
class CreditOfferResponse(BaseModel):
    credit_offer_id: int
    lender_name: str
    offered_credit_amount: Decimal = Field(gt=0)
    annual_interest_rate_percent: Decimal = Field(ge=0)
    interest_free_days: Optional[int] = None
    offer_expiry_date_time: datetime

    model_config = ConfigDict(from_attributes=True)


# 3. UPI AutoPay
class AutopayMandateResponse(BaseModel):
    mandate_id: int
    merchant_name: str
    maximum_allowed_debit_amount: Decimal = Field(gt=0)
    autopay_status: str
    next_payment_date_time: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


# 4. Bharat Gold Vault Holdings
class GoldHoldingResponse(BaseModel):
    total_24k_gold_weight_grams: Decimal = Field(ge=0)

    model_config = ConfigDict(from_attributes=True)


# 5. Bharat Gold Vault Price
class GoldPriceResponse(BaseModel):
    price_per_gram_24k_gold: Decimal = Field(gt=0)
    price_date_time: datetime

    model_config = ConfigDict(from_attributes=True)
