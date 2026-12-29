from datetime import datetime, timezone, timedelta
import secrets

from jose import jwt
from sqlalchemy.orm import Session

from app.models.user import User, LoginAttempt, Device, RevokedToken, OTPChallenge

from app.schemas.auth import UserRegister

from app.core.security import hash_password, verify_password, create_access_token

from app.core.config import settings
from app.services.profile_service import deliver


# DEVICE DETAILS
def get_device_details(user_agent: str):

    ua = user_agent.lower()

    if "ipad" in ua or "tablet" in ua:
        device_type = "TABLET"
    elif "mobile" in ua or "android" in ua or "iphone" in ua:
        device_type = "MOBILE"
    else:
        device_type = "LAPTOP"

    if "windows" in ua:
        operating_system = "Windows"
    elif "android" in ua:
        operating_system = "Android"
    elif "iphone" in ua or "ipad" in ua:
        operating_system = "iOS"
    elif "mac os" in ua or "macintosh" in ua:
        operating_system = "macOS"
    elif "linux" in ua:
        operating_system = "Linux"
    else:
        operating_system = "Unknown"

    if "edg/" in ua:
        browser = "Edge"
    elif "chrome/" in ua:
        browser = "Chrome"
    elif "firefox/" in ua:
        browser = "Firefox"
    elif "safari/" in ua:
        browser = "Safari"
    else:
        browser = "Unknown"

    return device_type, operating_system, browser


# USER REGISTRATION
def register_user(db: Session, user_data: UserRegister):

    match = User.mobile_number == user_data.mobile_number
    if user_data.email:
        match = match | (User.email == user_data.email)
    existing_user = db.query(User).filter(match).first()

    if existing_user:
        raise ValueError("Email or mobile number already registered")

    new_user = User(
        full_name=user_data.full_name,
        email=user_data.email,
        mobile_number=user_data.mobile_number,
        password_hash=hash_password(user_data.password),
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user


# USER LOGIN
def login_user(db: Session, identifier: str, password: str, user_agent: str = ""):

    user = (
        db.query(User)
        .filter((User.email == identifier) | (User.mobile_number == identifier))
        .first()
    )

    if not user:
        attempt = LoginAttempt(
            login_method="PASSWORD",
            login_identifier=identifier,
            is_success=False,
            failure_reason="User not found",
        )

        db.add(attempt)
        db.commit()

        raise ValueError("Invalid email/mobile number or password")

    if not user.password_hash or not verify_password(password, user.password_hash):
        attempt = LoginAttempt(
            user_id=user.user_id,
            login_method="PASSWORD",
            login_identifier=identifier,
            is_success=False,
            failure_reason="Invalid password",
        )

        db.add(attempt)
        db.commit()

        raise ValueError("Invalid email/mobile number or password")

    if user.account_status != "ACTIVE":
        attempt = LoginAttempt(
            user_id=user.user_id,
            login_method="PASSWORD",
            login_identifier=identifier,
            is_success=False,
            failure_reason="Account inactive",
        )

        db.add(attempt)
        db.commit()

        raise ValueError("Account is not active")

    attempt = LoginAttempt(
        user_id=user.user_id,
        login_method="PASSWORD",
        login_identifier=identifier,
        is_success=True,
    )

    db.add(attempt)

    device_type, operating_system, browser = get_device_details(user_agent)

    device = Device(
        user_id=user.user_id,
        device_name=f"{operating_system} {device_type}",
        device_type=device_type,
        operating_system=operating_system,
        browser=browser,
    )

    db.add(device)
    db.commit()

    # Include current token version in JWT
    access_token = create_access_token(
        {"sub": str(user.user_id), "token_version": user.token_version}
    )

    return user, access_token


# USER LOGOUT
def logout_user(db: Session, token: str):

    payload = jwt.decode(
        token, settings.JWT_SECRET_KEY, algorithms=[settings.JWT_ALGORITHM]
    )

    token_jti = payload.get("jti")
    user_id = payload.get("sub")

    if not token_jti or not user_id:
        raise ValueError("Invalid token")

    user = db.query(User).filter(User.user_id == int(user_id)).first()

    if not user:
        raise ValueError("User not found")

    existing_token = (
        db.query(RevokedToken).filter(RevokedToken.token_jti == token_jti).first()
    )

    if existing_token:
        raise ValueError("Token already revoked")

    expires_at = datetime.fromtimestamp(payload["exp"], tz=timezone.utc).replace(
        tzinfo=None
    )

    revoked_token = RevokedToken(
        user_id=user.user_id,
        user_name=user.full_name,
        token_jti=token_jti,
        expires_at=expires_at,
    )

    db.add(revoked_token)
    db.commit()

    return True


# SEND LOGIN OTP
def send_otp(db: Session, mobile_number: str):

    user = db.query(User).filter(User.mobile_number == mobile_number).first()

    if not user:
        raise ValueError("Mobile number is not registered")

    if user.account_status != "ACTIVE":
        raise ValueError("Account is not active")

    db.refresh(user, with_for_update=True)
    if user.mobile_number != mobile_number or user.account_status != "ACTIVE":
        raise ValueError("Contact changed")
    active = db.query(OTPChallenge).filter(
        OTPChallenge.user_id == user.user_id,
        OTPChallenge.purpose.in_(["LOGIN", "PASSWORD_RESET"]),
        OTPChallenge.verified_at.is_(None),
    )
    current = datetime.now(timezone.utc).replace(tzinfo=None)
    if active.filter(OTPChallenge.created_at > current - timedelta(minutes=1)).first():
        raise ValueError("Wait before requesting another code")
    active.update({"expires_at": current})
    otp = str(secrets.randbelow(900000) + 100000)

    otp_hash = hash_password(otp)

    expires_at = datetime.now(timezone.utc) + timedelta(minutes=5)

    otp_record = OTPChallenge(
        user_id=user.user_id,
        mobile_number=mobile_number,
        otp_hash=otp_hash,
        purpose="LOGIN",
        expires_at=expires_at.replace(tzinfo=None),
    )

    db.add(otp_record)
    db.flush()
    deliver("phone", mobile_number, otp)
    db.commit()


# VERIFY LOGIN OTP
def verify_otp(db: Session, mobile_number: str, otp: str):

    otp_record = (
        db.query(OTPChallenge)
        .filter(
            OTPChallenge.mobile_number == mobile_number,
            OTPChallenge.purpose == "LOGIN",
            OTPChallenge.verified_at.is_(None),
        )
        .order_by(OTPChallenge.otp_id.desc())
        .with_for_update()
        .first()
    )

    if not otp_record:
        raise ValueError("OTP not found. Please request a new OTP")

    if otp_record.expires_at < datetime.now(timezone.utc).replace(tzinfo=None):
        raise ValueError("OTP has expired")

    if otp_record.attempts >= 5:
        raise ValueError("Maximum OTP attempts exceeded")

    otp_record.attempts = (otp_record.attempts or 0) + 1

    if not verify_password(otp, otp_record.otp_hash):
        db.commit()
        raise ValueError("Invalid OTP")

    user = db.query(User).filter(User.user_id == otp_record.user_id).first()

    if (
        not user
        or user.mobile_number != mobile_number
        or user.account_status != "ACTIVE"
    ):
        db.commit()
        raise ValueError("User account is not active")

    otp_record.verified_at = datetime.now(timezone.utc).replace(tzinfo=None)

    db.commit()

    # Include current token version in JWT
    access_token = create_access_token(
        {"sub": str(user.user_id), "token_version": user.token_version}
    )

    return user, access_token


# SEND PASSWORD RESET OTP
def send_password_reset_otp(db: Session, mobile_number: str):

    user = db.query(User).filter(User.mobile_number == mobile_number).first()

    if not user:
        raise ValueError("Mobile number is not registered")

    if user.account_status != "ACTIVE":
        raise ValueError("Account is not active")

    db.refresh(user, with_for_update=True)
    if user.mobile_number != mobile_number or user.account_status != "ACTIVE":
        raise ValueError("Contact changed")
    active = db.query(OTPChallenge).filter(
        OTPChallenge.user_id == user.user_id,
        OTPChallenge.purpose.in_(["LOGIN", "PASSWORD_RESET"]),
        OTPChallenge.verified_at.is_(None),
    )
    current = datetime.now(timezone.utc).replace(tzinfo=None)
    if active.filter(OTPChallenge.created_at > current - timedelta(minutes=1)).first():
        raise ValueError("Wait before requesting another code")
    active.update({"expires_at": current})
    otp = str(secrets.randbelow(900000) + 100000)

    otp_hash = hash_password(otp)

    expires_at = datetime.now(timezone.utc) + timedelta(minutes=5)

    otp_record = OTPChallenge(
        user_id=user.user_id,
        mobile_number=mobile_number,
        otp_hash=otp_hash,
        purpose="PASSWORD_RESET",
        expires_at=expires_at.replace(tzinfo=None),
    )

    db.add(otp_record)
    db.flush()
    deliver("phone", mobile_number, otp)
    db.commit()


# RESET PASSWORD USING OTP
def reset_password_with_otp(
    db: Session, mobile_number: str, otp: str, new_password: str
):

    otp_record = (
        db.query(OTPChallenge)
        .filter(
            OTPChallenge.mobile_number == mobile_number,
            OTPChallenge.purpose == "PASSWORD_RESET",
            OTPChallenge.verified_at.is_(None),
        )
        .order_by(OTPChallenge.otp_id.desc())
        .with_for_update()
        .first()
    )

    if not otp_record:
        raise ValueError("OTP not found. Request a new OTP")

    if otp_record.expires_at < datetime.now(timezone.utc).replace(tzinfo=None):
        raise ValueError("OTP has expired")

    if otp_record.attempts >= 5:
        raise ValueError("Maximum OTP attempts exceeded")

    otp_record.attempts = (otp_record.attempts or 0) + 1

    if not verify_password(otp, otp_record.otp_hash):
        db.commit()
        raise ValueError("Invalid OTP")

    user = db.query(User).filter(User.user_id == otp_record.user_id).first()

    if (
        not user
        or user.mobile_number != mobile_number
        or user.account_status != "ACTIVE"
    ):
        db.commit()
        raise ValueError("User account is not active")

    # Update password with hashed password
    user.password_hash = hash_password(new_password)

    # Invalidate all previously issued JWT tokens
    user.token_version = (user.token_version or 0) + 1

    # Mark OTP as used
    otp_record.verified_at = datetime.now(timezone.utc).replace(tzinfo=None)

    # Save password and token version changes
    db.commit()

    return True
