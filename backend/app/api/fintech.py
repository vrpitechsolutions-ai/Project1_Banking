from datetime import datetime, timezone

from fastapi import APIRouter
from sqlalchemy.orm import Session

from app.models.dashboard import (
    WalletSnapshot,
    CreditOffer,
    AutopayMandate,
    GoldHolding,
    GoldQuote,
)
router = APIRouter(
    prefix="/api/v1/fintech",
    tags=["Fintech Dashboard"]
)


@router.get("/health")
def fintech_health():
    return {
        "status": "success",
        "message": "Fintech API is running",
        "features": [
            "wallet",
            "pre_approved_credit",
            "upi_autopay",
            "bharat_gold_vault"
        ]
    }


def get_wallet_snapshot(db: Session, user_id: int):
    return (
        db.query(WalletSnapshot)
        .filter(WalletSnapshot.user_id == user_id)
        .first()
    )


def get_credit_offers(db: Session, user_id: int):
    now = datetime.now(timezone.utc)

    return (
        db.query(CreditOffer)
        .filter(
            CreditOffer.user_id == user_id,
            CreditOffer.offer_expiry_date_time > now
        )
        .all()
    )
def get_autopay_mandates(db: Session, user_id: int):
    return (
        db.query(AutopayMandate)
        .filter(AutopayMandate.user_id == user_id)
        .all()
    )
def get_gold_holding(db: Session, user_id: int):
    return (
        db.query(GoldHolding)
        .filter(GoldHolding.user_id == user_id)
        .first()
    )


def get_latest_gold_price(db: Session):
    return (
        db.query(GoldQuote)
        .order_by(GoldQuote.price_date_time.desc())
        .first()
    )