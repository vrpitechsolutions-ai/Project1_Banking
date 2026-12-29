from typing import Annotated
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.models.profile_support import UserAddress
from app.schemas.address import AddressCreate, AddressUpdate, AddressResponse
from app.services import address_service as service

router = APIRouter(prefix="/api/addresses", tags=["Addresses"])
DB = Annotated[Session, Depends(get_db)]
Current = Annotated[User, Depends(get_current_user)]


@router.get("", response_model=list[AddressResponse], response_model_by_alias=False)
def addresses(db: DB, user: Current):
    return service.owned(db, user).order_by(UserAddress.address_id).all()


@router.post("", response_model=AddressResponse, status_code=201)
def create(data: AddressCreate, db: DB, user: Current):
    return service.save(db, user, data)


@router.put("/{address_id}", response_model=AddressResponse)
def update(address_id: int, data: AddressUpdate, db: DB, user: Current):
    return service.save(db, user, data, address_id)


@router.patch("/{address_id}/default", response_model=AddressResponse)
def set_default(address_id: int, db: DB, user: Current):
    return service.save(db, user, address_id=address_id)


@router.delete("/{address_id}", status_code=204)
def remove(address_id: int, db: DB, user: Current):
    service.delete(db, user, address_id)
