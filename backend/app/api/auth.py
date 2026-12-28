from fastapi import APIRouter

router = APIRouter()

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Request
)

from fastapi.security import (
    HTTPBearer,
    HTTPAuthorizationCredentials
)

from sqlalchemy.orm import Session

from app.db.session import get_db

from app.schemas.auth import (
    UserRegister,
    UserLogin,
    SendOTPRequest,
    VerifyOTPRequest,
    PasswordResetOTPRequest,
    ResetPasswordRequest
)

from app.services.auth_service import (
    register_user,
    login_user,
    logout_user,
    send_otp,
    verify_otp,
    send_password_reset_otp,
    reset_password_with_otp
)

from app.api.dependencies import get_current_user


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)

security = HTTPBearer()


# USER REGISTRATION
@router.post("/register")
def register(
    data: UserRegister,
    db: Session = Depends(get_db)
):
    try:
        user = register_user(db, data)

        return {
            "message": "User registered successfully",
            "user_id": user.user_id,
            "full_name": user.full_name,
            "email": user.email,
            "mobile_number": user.mobile_number
        }

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


# USER LOGIN
@router.post("/login")
def login(
    data: UserLogin,
    request: Request,
    db: Session = Depends(get_db)
):
    try:
        user_agent = request.headers.get("user-agent", "")

        user, access_token = login_user(
            db,
            data.identifier,
            data.password,
            user_agent
        )

        return {
            "message": "Login successful",
            "user_id": user.user_id,
            "access_token": access_token,
            "token_type": "bearer"
        }

    except ValueError as e:
        raise HTTPException(status_code=401, detail=str(e))


# GET CURRENT USER
@router.get("/me")
def get_my_profile(
    current_user=Depends(get_current_user)
):
    return {
        "message": "Authentication successful",
        "user_id": current_user.user_id,
        "full_name": current_user.full_name,
        "email": current_user.email,
        "mobile_number": current_user.mobile_number
    }


# USER LOGOUT
@router.post("/logout")
def logout(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    try:
        logout_user(db, credentials.credentials)

        return {
            "message": "Logout successful"
        }

    except ValueError as e:
        raise HTTPException(status_code=401, detail=str(e))


# SEND LOGIN OTP API
@router.post("/send-otp")
def send_otp_api(
    data: SendOTPRequest,
    db: Session = Depends(get_db)
):
    try:
        otp = send_otp(db, data.mobile_number)

        return {
            "message": "OTP generated successfully",
            "development_otp": otp
        }

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


# VERIFY LOGIN OTP API
@router.post("/verify-otp")
def verify_otp_api(
    data: VerifyOTPRequest,
    db: Session = Depends(get_db)
):
    try:
        user, access_token = verify_otp(
            db,
            data.mobile_number,
            data.otp
        )

        return {
            "message": "OTP verified successfully",
            "user_id": user.user_id,
            "full_name": user.full_name,
            "access_token": access_token,
            "token_type": "bearer"
        }

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


# SEND PASSWORD RESET OTP API
@router.post("/forgot-password")
def forgot_password(
    data: PasswordResetOTPRequest,
    db: Session = Depends(get_db)
):
    try:
        otp = send_password_reset_otp(
            db,
            data.mobile_number
        )

        return {
            "message": "Password reset OTP generated successfully",
            "development_otp": otp
        }

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


# RESET PASSWORD API
@router.post("/reset-password")
def reset_password(
    data: ResetPasswordRequest,
    db: Session = Depends(get_db)
):
    try:
        reset_password_with_otp(
            db,
            data.mobile_number,
            data.otp,
            data.new_password
        )

        return {
            "message": "Password reset successfully. Please login with your new password."
        }

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
