
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field


class ReferralCodeResponse(BaseModel):
    referral_code_id: int
    referral_code: str
    is_active: bool

    model_config = ConfigDict(from_attributes=True)


class ReferralApplyRequest(BaseModel):
    referral_code: str = Field(
        min_length=6,
        max_length=32,
        pattern=r"^[A-Za-z0-9]+$",
    )


class ReferralApplyResponse(BaseModel):
    message: str
    referral_id: int
    referral_status: str


class ReferralHistoryItem(BaseModel):
    referral_id: int
    referral_code_id: int
    referred_user_id: int
    referral_status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ReferralRewardResponse(BaseModel):
    referral_reward_id: int
    referral_id: int
    reward_amount: Decimal
    reward_status: str

    model_config = ConfigDict(from_attributes=True)
