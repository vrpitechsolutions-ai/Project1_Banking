from pydantic import field_validator
from decimal import Decimal
from typing import Annotated

from pydantic import Field
"""E-Kart API response schemas."""

from datetime import date, datetime, time

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


class ShipmentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    shipment_id: int
    customer_id: int
    awb_number: str
    shipment_type: str
    shipment_status: str
    created_at: datetime
    updated_at: datetime


class TrackingEventResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    tracking_event_id: int
    shipment_id: int
    tracking_status: str
    location: str | None
    description: str | None
    event_timestamp: datetime
    updated_by: str | None
    created_at: datetime


class PickupScheduleResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    schedule_id: int
    shipment_id: int
    pickup_date: date
    time_window_start: time
    time_window_end: time
    pickup_status: str
    rescheduled_at: datetime | None
    cancellation_reason: str | None
    created_at: datetime
    updated_at: datetime


class CourierPackageCreate(BaseModel):
    package_category: str = Field(
        min_length=1,
        max_length=50
    )

    weight_kg: Annotated[
        Decimal,
        Field(gt=0, max_digits=10, decimal_places=2)
    ]

    length_cm: Annotated[
        Decimal,
        Field(gt=0, max_digits=10, decimal_places=2)
    ]

    width_cm: Annotated[
        Decimal,
        Field(gt=0, max_digits=10, decimal_places=2)
    ]

    height_cm: Annotated[
        Decimal,
        Field(gt=0, max_digits=10, decimal_places=2)
    ]

    declared_value: Annotated[
        Decimal,
        Field(ge=0, max_digits=12, decimal_places=2)
    ]

    is_insured: bool = False

class CourierAddressBase(BaseModel):
    address_line: str = Field(min_length=5, max_length=255)
    city: str = Field(min_length=2, max_length=100)
    state: str = Field(min_length=2, max_length=100)
    pincode: str = Field(pattern=r"^[1-9][0-9]{5}$")

    @field_validator("pincode")
    @classmethod
    def validate_pincode(cls, value: str) -> str:
        return value


class CourierPickupAddressCreate(CourierAddressBase):
    contact_name: str = Field(min_length=2, max_length=100)
    contact_phone: str = Field(pattern=r"^[6-9][0-9]{9}$")


class CourierDeliveryAddressCreate(CourierAddressBase):
    recipient_name: str = Field(min_length=2, max_length=100)
    recipient_phone: str = Field(pattern=r"^[6-9][0-9]{9}$")



class CourierPickupScheduleCreate(BaseModel):
    pickup_date: date
    time_window_start: time
    time_window_end: time

    @model_validator(mode="after")
    def validate_pickup_window(self):
        if self.time_window_end <= self.time_window_start:
            raise ValueError(
                "Pickup end time must be later than start time"
            )

        if self.pickup_date < date.today():
            raise ValueError(
                "Pickup date cannot be in the past"
            )

        return self


from typing import Literal


class CourierBookingCreate(BaseModel):
    shipment_type: Literal["STANDARD", "EXPRESS"]

    package: CourierPackageCreate

    pickup_address: CourierPickupAddressCreate

    delivery_address: CourierDeliveryAddressCreate

    pickup_schedule: CourierPickupScheduleCreate