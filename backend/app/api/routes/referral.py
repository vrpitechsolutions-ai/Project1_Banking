
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.referral import (
    ReferralCodeResponse,
    ReferralApplyRequest,
    ReferralApplyResponse,
    ReferralHistoryItem,
)
from app.services.referral_service import (
    get_or_create_referral_code,
    apply_referral_code,
    get_my_referrals,
)


router = APIRouter(
    prefix="/api/referrals",
    tags=["Referrals"],
)


@router.get(
    "/my-code",
    response_model=ReferralCodeResponse,
)
def my_referral_code(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_or_create_referral_code(db, current_user)


@router.post(
    "/apply",
    response_model=ReferralApplyResponse,
    status_code=status.HTTP_201_CREATED,
)
def apply_code(
    data: ReferralApplyRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    referral = apply_referral_code(
        db=db,
        current_user=current_user,
        referral_code=data.referral_code,
    )

    return {
        "message": "Referral code applied successfully.",
        "referral_id": referral.referral_id,
        "referral_status": referral.referral_status,
    }


@router.get(
    "/my-referrals",
    response_model=list[ReferralHistoryItem],
)
def my_referral_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_my_referrals(db, current_user)
