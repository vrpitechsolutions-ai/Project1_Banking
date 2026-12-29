"""E-Kart shipment query and tracking utilities."""

from uuid import uuid4

from sqlalchemy.orm import Session

from app.models.courier_shipments import CourierShipment
from app.models.courier_tracking_events import CourierTrackingEvent
from app.models.courier_pickup_schedules import CourierPickupSchedule


def get_shipment_by_awb(db: Session, awb_number: str):
    """Retrieve a shipment using its AWB tracking number."""

    return (
        db.query(CourierShipment)
        .filter(CourierShipment.awb_number == awb_number)
        .first()
    )


def get_tracking_history(db: Session, shipment_id: int):
    """Retrieve shipment tracking events, newest first."""

    return (
        db.query(CourierTrackingEvent)
        .filter(CourierTrackingEvent.shipment_id == shipment_id)
        .order_by(CourierTrackingEvent.event_timestamp.desc())
        .all()
    )


def get_pickup_schedule(db: Session, shipment_id: int):
    """Retrieve the latest pickup schedule for a shipment."""

    return (
        db.query(CourierPickupSchedule)
        .filter(CourierPickupSchedule.shipment_id == shipment_id)
        .order_by(CourierPickupSchedule.schedule_id.desc())
        .first()
    )


def generate_awb_number() -> str:
    """Generate a shipment tracking identifier."""

    return f"EK-{uuid4().hex[:16].upper()}-IN"