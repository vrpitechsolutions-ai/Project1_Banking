from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.api.dependencies import get_current_user
from app.models.user import User
from app.schemas.profile import ProfileResponse
from app.services.profile_service import get_profile


router = APIRouter(
    prefix="/profile",
    tags=["Profile Management"]
)


@router.get("/me", response_model=ProfileResponse)
def view_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_profile(db, current_user)
from app.schemas.profile import ProfileUpdateRequest, PublicProfile, Contact, Verification
from app.services import profile_service as service
from typing import Annotated

api = APIRouter(prefix="/api/profile", tags=["Profile Management"])
DB = Annotated[Session, Depends(get_db)]
Current = Annotated[User, Depends(get_current_user)]


@api.get("", response_model=PublicProfile)
def read(db: DB, user: Current):
    return service.public_profile(db, user)


@api.put("", response_model=PublicProfile)
def update(data: ProfileUpdateRequest, db: DB, user: Current):
    return service.update(db, user, data)


@api.post("/send-otp", status_code=204)
def send(data: Contact, db: DB, user: Current):
    service.send(db, user, data.channel)


@api.post("/verify-otp", response_model=PublicProfile)
def verify(data: Verification, db: DB, user: Current):
    return service.verify(db, user, data.channel, data.otp)
