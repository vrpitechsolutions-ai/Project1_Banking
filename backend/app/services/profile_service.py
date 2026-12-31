import json
import secrets
from datetime import datetime, timedelta, timezone
from http.client import HTTPSConnection, HTTPException as HTTPError
from urllib.parse import urlsplit

from fastapi import HTTPException
from sqlalchemy import func
from sqlalchemy.exc import IntegrityError

from app.core.config import settings
from app.core.security import hash_password, verify_password
from app.models.user import OTPChallenge


from sqlalchemy.orm import Session

from app.models.user import User, UserProfile
from app.schemas.profile import ProfileResponse


def get_profile(db: Session, current_user: User) -> ProfileResponse:

    profile = (
        db.query(UserProfile)
        .filter(UserProfile.user_id == current_user.user_id)
        .one_or_none()
    )

    return ProfileResponse(
        user_id=current_user.user_id,
        full_name=current_user.full_name,
        email=current_user.email,
        mobile_number=current_user.mobile_number,
        gender=profile.gender if profile else None,
        date_of_birth=profile.date_of_birth if profile else None,
        profile_image_url=profile.profile_image_url if profile else None,
        occupation=profile.occupation if profile else None,
        email_verified=bool(current_user.email_verified),
        mobile_verified=bool(current_user.mobile_verified),
        customer_since=current_user.created_at,
    )


def public_profile(db, user):
    p = get_profile(db, user)
    return dict(
        fullName=p.full_name,
        email=p.email,
        phone=p.mobile_number,
        gender=p.gender,
        dateOfBirth=p.date_of_birth,
        emailVerified=p.email_verified,
        phoneVerified=p.mobile_verified,
    )


def lock(db, user):
    db.refresh(user, with_for_update=True)


def now():
    return datetime.now(timezone.utc).replace(tzinfo=None)


def challenges(db, user, channel):
    return db.query(OTPChallenge).filter_by(
        user_id=user.user_id, purpose="PROFILE_" + channel.upper()
    )


def update(db, user, data):
    lock(db, user)
    phone = data.phone[-10:]
    other = db.query(User).filter(User.user_id != user.user_id)
    if other.filter(User.mobile_number.in_([phone, "+91" + phone])).first() or (
        data.email
        and other.filter(func.lower(User.email) == data.email.lower()).first()
    ):
        raise HTTPException(409, "Email or phone already registered")
    if user.email != data.email:
        user.email = data.email
        user.email_verified = False
        challenges(db, user, "email").update({"expires_at": now()})
    if user.mobile_number != data.phone:
        db.query(OTPChallenge).filter(
            OTPChallenge.user_id == user.user_id,
            OTPChallenge.purpose.in_(["LOGIN", "PASSWORD_RESET"]),
        ).update({"expires_at": now()})
        user.mobile_number = data.phone
        user.mobile_verified = False
        challenges(db, user, "phone").update({"expires_at": now()})
    user.full_name = data.fullName
    user.updated_at = now()
    profile = db.query(UserProfile).filter_by(user_id=user.user_id).first()
    if profile is None:
        profile = UserProfile(user_id=user.user_id)
        db.add(profile)
    profile.gender = data.gender
    profile.date_of_birth = data.dateOfBirth
    profile.updated_at = now()
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(409, "Profile conflicts with an existing record") from exc
    return public_profile(db, user)


def deliver(channel, recipient, code):
    url = urlsplit(settings.PROFILE_OTP_URL or "")
    if url.scheme != "https" or not url.hostname or not settings.PROFILE_OTP_TOKEN:
        raise HTTPException(503, "Verification delivery is not configured")
    conn = HTTPSConnection(url.hostname, url.port, timeout=5)
    try:
        body = json.dumps(dict(channel=channel, recipient=recipient, otp=code))
        conn.request(
            "POST",
            url.path or "/",
            body,
            {
                "Authorization": "Bearer " + settings.PROFILE_OTP_TOKEN,
                "Content-Type": "application/json",
            },
        )
        if not 200 <= conn.getresponse().status < 300:
            raise HTTPException(502, "Could not deliver code")
    except (OSError, HTTPError) as exc:
        raise HTTPException(502, "Could not deliver code") from exc
    finally:
        conn.close()


def send(db, user, channel):
    lock(db, user)
    recipient = user.email if channel == "email" else user.mobile_number
    if not recipient:
        raise HTTPException(400, "Save your contact details first")
    if (
        challenges(db, user, channel)
        .filter(OTPChallenge.created_at > now() - timedelta(minutes=1))
        .first()
    ):
        raise HTTPException(429, "Wait one minute before requesting another code")
    code = str(secrets.randbelow(900000) + 100000)
    db.add(
        OTPChallenge(
            user_id=user.user_id,
            mobile_number=user.mobile_number,
            purpose="PROFILE_" + channel.upper(),
            otp_hash=hash_password(code),
            created_at=now(),
            expires_at=now() + timedelta(minutes=5),
        )
    )
    db.flush()
    deliver(channel, recipient, code)
    db.commit()


def verify(db, user, channel, code):
    lock(db, user)
    row = challenges(db, user, channel).order_by(OTPChallenge.otp_id.desc()).first()
    if not row or row.verified_at or row.expires_at <= now() or row.attempts >= 5:
        raise HTTPException(400, "Request a new verification code")
    if not verify_password(code, row.otp_hash):
        row.attempts += 1
        db.commit()
        raise HTTPException(400, "Incorrect verification code")
    row.verified_at = now()
    if channel == "email":
        user.email_verified = True
    else:
        user.mobile_verified = True
    db.commit()
    return public_profile(db, user)
