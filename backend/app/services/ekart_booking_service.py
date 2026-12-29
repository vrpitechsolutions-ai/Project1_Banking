"""E-Kart courier booking service."""

from sqlalchemy.orm import Session

from app.schemas.ekart import CourierBookingCreate

from app.models.courier_shipments import CourierShipment
from app.models.courier_packages import CourierPackage
from app.models.courier_pickup_addresses import CourierPickupAddress
from app.models.courier_delivery_addresses import CourierDeliveryAddress
from app.models.courier_pickup_schedules import CourierPickupSchedule

from app.services.ekart_service import generate_awb_number


def create_courier_booking(
    db: Session,
    booking: CourierBookingCreate,
    customer_id: int,
):
    """Create an E-Kart booking after customer authorization.

    Customer ownership must be verified by the caller.
    Database writes remain disabled until integration is approved.
    """

    if customer_id <= 0:
        raise ValueError("Invalid customer ID")

    raise NotImplementedError(
        "Courier booking writes are disabled until customer "
        "ownership and database integration are resolved."
    )