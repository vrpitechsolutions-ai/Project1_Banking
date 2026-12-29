from fastapi import HTTPException
from app.models.profile_support import UserAddress
from app.models.user import User
from app.schemas.address import AddressResponse


def owned(db, user):
    return db.query(UserAddress).filter_by(user_id=user.user_id)


def lock_address(db, user, address_id):
    db.query(User.user_id).filter_by(user_id=user.user_id).with_for_update().one()
    if address_id is None:
        return UserAddress(user_id=user.user_id)
    address = owned(db, user).filter_by(address_id=address_id).first()
    if address is None:
        raise HTTPException(404, "Address not found")
    return address


def save(db, user, data=None, address_id=None):
    address = lock_address(db, user, address_id)
    if data is None or data.isDefault:
        owned(db, user).filter_by(is_default_address=True).update({"is_default_address": False})
    if data:
        for name, value in data.model_dump().items():
            field = AddressResponse.model_fields[name]
            setattr(address, field.validation_alias or name, value)
    else:
        address.is_default_address = True
    db.add(address)
    db.commit()
    return address


def delete(db, user, address_id):
    db.delete(lock_address(db, user, address_id))
    db.commit()
