
import secrets
import string

from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models.referral import Referral, ReferralCode
from app.models.user import User


CODE_LENGTH = 10
CODE_CHARACTERS = string.ascii_uppercase + string.digits


def generate_referral_code(db: Session) -> str:
    """Generate a unique 10-character referral code."""

    for _ in range(10):
        code = "".join(
            secrets.choice(CODE_CHARACTERS)
            for _ in range(CODE_LENGTH)
        )

        existing = db.query(ReferralCode).filter(
            ReferralCode.referral_code == code
        ).first()

        if not existing:
            return code

    raise HTTPException(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        detail="Unable to generate a unique referral code.",
    )


def get_or_create_referral_code(
    db: Session,
    current_user: User,
) -> ReferralCode:
    """Return the user's existing code or create a new one."""

    existing = db.query(ReferralCode).filter(
        ReferralCode.user_id == current_user.user_id
    ).first()

    if existing:
        return existing

    for _ in range(5):
        code = generate_referral_code(db)

        referral_code = ReferralCode(
            user_id=current_user.user_id,
            referral_code=code,
            is_active=True,
        )

        try:
            db.add(referral_code)
            db.commit()
            db.refresh(referral_code)
            return referral_code

        except IntegrityError:
            db.rollback()

            # Another request may have created this user's code.
            existing = db.query(ReferralCode).filter(
                ReferralCode.user_id == current_user.user_id
            ).first()

            if existing:
                return existing

    raise HTTPException(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        detail="Unable to create referral code. Please try again.",
    )


def apply_referral_code(
    db: Session,
    current_user: User,
    referral_code: str,
) -> Referral:
    """Apply another user's referral code."""

    normalized_code = referral_code.strip().upper()

    code_record = db.query(ReferralCode).filter(
        ReferralCode.referral_code == normalized_code,
        ReferralCode.is_active.is_(True),
    ).first()

    if not code_record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Invalid or inactive referral code.",
        )

    # Prevent users from using their own referral code.
    if code_record.user_id == current_user.user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot apply your own referral code.",
        )

    # A user can only be referred once.
    existing_referral = db.query(Referral).filter(
        Referral.referred_user_id == current_user.user_id
    ).first()

    if existing_referral:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="You have already applied a referral code.",
        )

    referral = Referral(
        referral_code_id=code_record.referral_code_id,
        referred_user_id=current_user.user_id,
        referral_status="PENDING",
    )

    try:
        db.add(referral)
        db.commit()
        db.refresh(referral)
        return referral

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A referral has already been applied for this user.",
        )


def get_my_referrals(
    db: Session,
    current_user: User,
) -> list[Referral]:
    """Get referrals generated using the current user's code."""

    code_record = db.query(ReferralCode).filter(
        ReferralCode.user_id == current_user.user_id
    ).first()

    if not code_record:
        return []

    return db.query(Referral).filter(
        Referral.referral_code_id == code_record.referral_code_id
    ).order_by(Referral.created_at.desc()).all()
