from pydantic import BaseModel, Field


# USER REGISTRATION
class UserRegister(BaseModel):
    full_name: str = Field(min_length=2, max_length=100)
    email: str | None = None
    mobile_number: str = Field(min_length=10, max_length=15)
    password: str = Field(min_length=8, max_length=128)


# USER LOGIN
class UserLogin(BaseModel):
    identifier: str
    password: str


# TOKEN RESPONSE
class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


# LOGIN RESPONSE
class LoginResponse(BaseModel):
    message: str
    access_token: str
    token_type: str = "bearer"


# SEND OTP REQUEST
class SendOTPRequest(BaseModel):
    mobile_number: str = Field(
        min_length=10,
        max_length=15
    )


# VERIFY OTP REQUEST
class VerifyOTPRequest(BaseModel):
    mobile_number: str = Field(
        min_length=10,
        max_length=15
    )

    otp: str = Field(
        min_length=6,
        max_length=6,
        pattern=r"^[0-9]{6}$"
    )


# OTP RESPONSE
class OTPResponse(BaseModel):
    message: str


# OTP LOGIN RESPONSE
class OTPLoginResponse(BaseModel):
    message: str
    access_token: str
    token_type: str = "bearer"


# PASSWORD RESET REQUEST
class PasswordResetOTPRequest(BaseModel):
    mobile_number: str = Field(min_length=10, max_length=15)


# RESET PASSWORD REQUEST
class ResetPasswordRequest(BaseModel):
    mobile_number: str = Field(min_length=10, max_length=15)
    otp: str = Field(min_length=6, max_length=6, pattern=r"^[0-9]{6}$")
    new_password: str = Field(min_length=8, max_length=128)
