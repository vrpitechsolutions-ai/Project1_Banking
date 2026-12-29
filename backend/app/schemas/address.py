from typing import Literal
from pydantic import BaseModel, ConfigDict, Field


class AddressCreate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")
    type: Literal["Home", "Work", "Other"]
    fullName: str = Field(min_length=1, max_length=100)
    phone: str = Field(pattern=r"^[6-9][0-9]{9}$")
    pinCode: str = Field(pattern=r"^[1-9][0-9]{5}$")
    houseFlat: str = Field(min_length=1, max_length=200)
    street: str = Field(min_length=1, max_length=200)
    city: str = Field(min_length=1, max_length=100)
    state: str = Field(min_length=1, max_length=100)
    landmark: str | None = Field(None, max_length=150)
    isDefault: bool = False


class AddressUpdate(AddressCreate):
    pass


class AddressResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int = Field(validation_alias="address_id")
    type: str = Field(validation_alias="address_type")
    fullName: str = Field(validation_alias="receiver_name")
    phone: str = Field(validation_alias="receiver_mobile_number")
    pinCode: str = Field(validation_alias="pin_code")
    houseFlat: str = Field(validation_alias="house_and_building_number")
    street: str | None = Field(validation_alias="area_name")
    city: str
    state: str
    landmark: str | None
    isDefault: bool = Field(validation_alias="is_default_address")
