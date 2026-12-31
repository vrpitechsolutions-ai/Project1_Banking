"""E-Kart booking transaction logic.

Internal implementation only.
Do not expose until customer authorization is integrated.
"""

from sqlalchemy.orm import Session

from app.schemas.ekart import CourierBookingCreate

from app.models.courier_shipments import CourierShipment
from app.models.courier_packages import CourierPackage
from app.models.courier_pickup_addresses import CourierPickupAddress
from app.models.courier_delivery_addresses import CourierDeliveryAddress
from app.models.courier_pickup_schedules import CourierPickupSchedule

from app.services.ekart_service import generate_awb_number


def execute_booking_transaction(
    db: Session,
    booking: CourierBookingCreate,
    customer_id: int,
):
    """Create all courier booking records in one transaction.

    Caller must verify customer ownership before invoking.
    """

    if customer_id <= 0:
        raise ValueError("Invalid customer ID")

    try:
        # Step 1: Create shipment
        shipment = CourierShipment(
            customer_id=customer_id,
            awb_number=generate_awb_number(),
            shipment_type=booking.shipment_type,
            shipment_status="BOOKED",
        )

        db.add(shipment)
        db.flush()

        # Step 2: Create package
        package = CourierPackage(
            shipment_id=shipment.shipment_id,
            **booking.package.model_dump(),
        )

        db.add(package)

        # Step 3: Create pickup address
        pickup_address = CourierPickupAddress(
            shipment_id=shipment.shipment_id,
            **booking.pickup_address.model_dump(),
        )

        db.add(pickup_address)

        # Step 4: Create delivery address
        delivery_address = CourierDeliveryAddress(
            shipment_id=shipment.shipment_id,
            **booking.delivery_address.model_dump(),
        )

        db.add(delivery_address)

        # Step 5: Create pickup schedule
        pickup_schedule = CourierPickupSchedule(
            shipment_id=shipment.shipment_id,
            **booking.pickup_schedule.model_dump(),
            pickup_status="SCHEDULED",
        )

        db.add(pickup_schedule)

        # Step 6: Commit all records together
        db.commit()

        return shipment

    except Exception:
        db.rollback()
        raise
