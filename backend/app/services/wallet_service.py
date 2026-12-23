from sqlalchemy.orm import Session

from app.models.wallet import WalletSnapshot


# Get wallet details for a particular user
def get_wallet_by_user_id(db: Session, user_id: int):
    wallet = (
        db.query(WalletSnapshot)
        .filter(WalletSnapshot.user_id == user_id)
        .first()
    )

    return wallet


# Get available wallet balance
def get_wallet_balance(db: Session, user_id: int):
    wallet = get_wallet_by_user_id(db, user_id)

    if wallet is None:
        return None

    return wallet.available_inr


# Get wallet KYC status
def get_wallet_kyc_status(db: Session, user_id: int):
    wallet = get_wallet_by_user_id(db, user_id)

    if wallet is None:
        return None

    return wallet.kyc_status