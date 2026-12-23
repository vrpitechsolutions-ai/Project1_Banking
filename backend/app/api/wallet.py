from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.api.dependencies import get_current_user
from app.models.user import User
from app.services.wallet_service import get_wallet_by_user_id


router = APIRouter(
    prefix="/api/wallet",
    tags=["Bharat Pay Wallet"]
)


@router.get("/")
def get_my_wallet(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    wallet = get_wallet_by_user_id(
        db,
        current_user.user_id
    )

    if wallet is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Wallet not found"
        )

    return {
        "wallet_id": wallet.wallet_id,
        "available_inr": str(wallet.available_inr),
        "kyc_status": wallet.kyc_status,
        "as_of": wallet.as_of.isoformat()
    }