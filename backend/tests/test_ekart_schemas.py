from app.schemas.ekart import CourierBookingCreate
from app.schemas.ekart import CourierPickupScheduleCreate
from app.schemas.ekart import (
    CourierPickupAddressCreate,
    CourierDeliveryAddressCreate,
)
from app.schemas.ekart import CourierPackageCreate
import unittest
from datetime import date, datetime, time, timezone
from decimal import Decimal

from pydantic import ValidationError

from app.schemas.ekart import (
    ShipmentResponse,
    TrackingEventResponse,
    PickupScheduleResponse,
)


class TestEkartSchemas(unittest.TestCase):

    def setUp(self):
        self.now = datetime.now(timezone.utc)

    def test_shipment_response(self):
        shipment = ShipmentResponse(
            shipment_id=1,
            customer_id=25,
            awb_number="EK-92041-IN",
            shipment_type="EXPRESS",
            shipment_status="IN_TRANSIT",
            created_at=self.now,
            updated_at=self.now,
        )

        self.assertEqual(shipment.awb_number, "EK-92041-IN")
        self.assertEqual(shipment.shipment_status, "IN_TRANSIT")

        data = shipment.model_dump(mode="json")
        self.assertEqual(data["shipment_id"], 1)

    def test_tracking_event_response(self):
        event = TrackingEventResponse(
            tracking_event_id=1,
            shipment_id=25,
            tracking_status="IN_TRANSIT",
            location="Bengaluru",
            description="Parcel reached sorting facility",
            event_timestamp=self.now,
            updated_by="E-Kart System",
            created_at=self.now,
        )

        self.assertEqual(event.shipment_id, 25)
        self.assertEqual(event.location, "Bengaluru")

    def test_pickup_schedule_response(self):
        schedule = PickupScheduleResponse(
            schedule_id=1,
            shipment_id=25,
            pickup_date=date(2026, 12, 29),
            time_window_start=time(10, 0),
            time_window_end=time(12, 0),
            pickup_status="SCHEDULED",
            rescheduled_at=None,
            cancellation_reason=None,
            created_at=self.now,
            updated_at=self.now,
        )

        self.assertEqual(schedule.pickup_status, "SCHEDULED")
        self.assertEqual(schedule.time_window_start, time(10, 0))

    def test_missing_required_shipment_field(self):
        with self.assertRaises(ValidationError):
            ShipmentResponse(
                shipment_id=1,
                customer_id=25,
                shipment_type="EXPRESS",
                shipment_status="BOOKED",
                created_at=self.now,
                updated_at=self.now,
            )


    def test_valid_courier_package(self):
        package = CourierPackageCreate(
            package_category="ELECTRONICS",
            weight_kg="2.50",
            length_cm="30.00",
            width_cm="20.00",
            height_cm="15.00",
            declared_value="5000.00",
            is_insured=True,
        )

        self.assertEqual(package.package_category, "ELECTRONICS")
        self.assertEqual(str(package.weight_kg), "2.50")
        self.assertTrue(package.is_insured)

    def test_invalid_courier_package(self):
        valid_data = {
            "package_category": "ELECTRONICS",
            "weight_kg": "2.50",
            "length_cm": "30.00",
            "width_cm": "20.00",
            "height_cm": "15.00",
            "declared_value": "5000.00",
        }

        invalid_cases = [
            {"weight_kg": "-1.00"},
            {"length_cm": "0"},
            {"width_cm": "-5.00"},
            {"height_cm": "0"},
            {"declared_value": "-100.00"},
        ]

        for invalid_values in invalid_cases:
            with self.subTest(invalid_values=invalid_values):
                data = {**valid_data, **invalid_values}

                with self.assertRaises(ValidationError):
                    CourierPackageCreate(**data)


    def test_valid_courier_addresses(self):
        pickup = CourierPickupAddressCreate(
            contact_name="Rajesh Kumar",
            contact_phone="9876543210",
            address_line="MG Road, Building 12",
            city="Bengaluru",
            state="Karnataka",
            pincode="560001",
        )

        delivery = CourierDeliveryAddressCreate(
            recipient_name="Amit Sharma",
            recipient_phone="9123456780",
            address_line="Andheri West, Building 20",
            city="Mumbai",
            state="Maharashtra",
            pincode="400053",
        )

        self.assertEqual(pickup.pincode, "560001")
        self.assertEqual(delivery.pincode, "400053")
        self.assertEqual(pickup.contact_name, "Rajesh Kumar")
        self.assertEqual(delivery.recipient_name, "Amit Sharma")

    def test_invalid_courier_addresses(self):
        valid_data = {
            "contact_name": "Rajesh Kumar",
            "contact_phone": "9876543210",
            "address_line": "MG Road, Building 12",
            "city": "Bengaluru",
            "state": "Karnataka",
            "pincode": "560001",
        }

        invalid_cases = [
            {"pincode": "56001"},
            {"pincode": "056001"},
            {"pincode": "ABCDEF"},
            {"contact_phone": "1234567890"},
            {"contact_phone": "98765"},
        ]

        for invalid_values in invalid_cases:
            with self.subTest(invalid_values=invalid_values):
                data = {**valid_data, **invalid_values}

                with self.assertRaises(ValidationError):
                    CourierPickupAddressCreate(**data)


    def test_valid_pickup_booking(self):
        from datetime import timedelta

        tomorrow = date.today() + timedelta(days=1)

        schedule = CourierPickupScheduleCreate(
            pickup_date=tomorrow,
            time_window_start=time(10, 0),
            time_window_end=time(12, 0),
        )

        self.assertEqual(schedule.pickup_date, tomorrow)
        self.assertEqual(schedule.time_window_start, time(10, 0))
        self.assertEqual(schedule.time_window_end, time(12, 0))

    def test_invalid_pickup_booking(self):
        from datetime import timedelta

        tomorrow = date.today() + timedelta(days=1)
        yesterday = date.today() - timedelta(days=1)

        invalid_cases = [
            {
                "pickup_date": yesterday,
                "time_window_start": time(10, 0),
                "time_window_end": time(12, 0),
            },
            {
                "pickup_date": tomorrow,
                "time_window_start": time(12, 0),
                "time_window_end": time(10, 0),
            },
            {
                "pickup_date": tomorrow,
                "time_window_start": time(10, 0),
                "time_window_end": time(10, 0),
            },
        ]

        for data in invalid_cases:
            with self.subTest(data=data):
                with self.assertRaises(ValidationError):
                    CourierPickupScheduleCreate(**data)


    def test_complete_courier_booking(self):
        from datetime import timedelta

        booking = CourierBookingCreate(
            shipment_type="EXPRESS",
            package={
                "package_category": "ELECTRONICS",
                "weight_kg": "2.50",
                "length_cm": "30.00",
                "width_cm": "20.00",
                "height_cm": "15.00",
                "declared_value": "5000.00",
                "is_insured": True,
            },
            pickup_address={
                "contact_name": "Rajesh Kumar",
                "contact_phone": "9876543210",
                "address_line": "MG Road, Building 12",
                "city": "Bengaluru",
                "state": "Karnataka",
                "pincode": "560001",
            },
            delivery_address={
                "recipient_name": "Amit Sharma",
                "recipient_phone": "9123456780",
                "address_line": "Andheri West, Building 20",
                "city": "Mumbai",
                "state": "Maharashtra",
                "pincode": "400053",
            },
            pickup_schedule={
                "pickup_date": date.today() + timedelta(days=1),
                "time_window_start": time(10, 0),
                "time_window_end": time(12, 0),
            },
        )

        self.assertEqual(booking.shipment_type, "EXPRESS")
        self.assertEqual(booking.package.weight_kg, Decimal("2.50"))
        self.assertEqual(booking.pickup_address.pincode, "560001")
        self.assertEqual(booking.delivery_address.pincode, "400053")

    def test_invalid_shipment_type(self):
        from datetime import timedelta

        valid_data = {
            "shipment_type": "INVALID",
            "package": {
                "package_category": "ELECTRONICS",
                "weight_kg": "2.50",
                "length_cm": "30",
                "width_cm": "20",
                "height_cm": "15",
                "declared_value": "5000",
            },
            "pickup_address": {
                "contact_name": "Rajesh Kumar",
                "contact_phone": "9876543210",
                "address_line": "MG Road, Building 12",
                "city": "Bengaluru",
                "state": "Karnataka",
                "pincode": "560001",
            },
            "delivery_address": {
                "recipient_name": "Amit Sharma",
                "recipient_phone": "9123456780",
                "address_line": "Andheri West, Building 20",
                "city": "Mumbai",
                "state": "Maharashtra",
                "pincode": "400053",
            },
            "pickup_schedule": {
                "pickup_date": date.today() + timedelta(days=1),
                "time_window_start": time(10, 0),
                "time_window_end": time(12, 0),
            },
        }

        with self.assertRaises(ValidationError):
            CourierBookingCreate(**valid_data)


if __name__ == "__main__":
    unittest.main()
