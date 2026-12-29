from datetime import date, datetime
from pydantic import BaseModel


class ProfileResponse(BaseModel):
    user_id: int
    full_name: str
    email: str | None
    mobile_number: str
    gender: str | None = None
    date_of_birth: date | None = None
    profile_image_url: str | None = None
    occupation: str | None = None
    email_verified: bool
    mobile_verified: bool
    customer_since: datetime
from typing import Literal
from pydantic import ConfigDict, EmailStr, Field, field_validator


class ProfileUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    fullName: str = Field(min_length=2, max_length=100)
    email: EmailStr | None = Field(max_length=150)
    phone: str = Field(pattern=r"^(?:\+91)?[6-9][0-9]{9}$")
    gender: str | None = Field(None, max_length=20)
    dateOfBirth: date | None = None

    @field_validator("dateOfBirth")
    @classmethod
    def check_birth(cls, value):
        if value and value > date.today():
            raise ValueError("Date of birth cannot be in the future")
        return value


class PublicProfile(BaseModel):
    fullName: str
    email: str | None
    phone: str
    gender: str | None
    dateOfBirth: date | None
    emailVerified: bool
    phoneVerified: bool


class Contact(BaseModel):
    channel: Literal["email", "phone"]


class Verification(Contact):
    otp: str = Field(pattern=r"^[0-9]{6}$")
