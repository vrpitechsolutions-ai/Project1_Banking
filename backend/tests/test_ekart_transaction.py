"""Unit tests for E-Kart booking transactions."""

import unittest
from datetime import date, timedelta
from unittest.mock import MagicMock, patch

from app.schemas.ekart import CourierBookingCreate
from app.services.ekart_transaction import execute_booking_transaction


class TestEkartTransaction(unittest.TestCase):

    def setUp(self):
        self.db = MagicMock()

        self.booking = CourierBookingCreate.model_validate({
            "shipment_type": "STANDARD",
            "package": {
                "package_category": "DOCUMENTS",
                "weight_kg": "1.50",
                "length_cm": "20.00",
                "width_cm": "15.00",
                "height_cm": "10.00",
                "declared_value": "500.00",
                "is_insured": False,
            },
            "pickup_address": {
                "contact_name": "Test Sender",
                "contact_phone": "9876543210",
                "address_line": "123 Main Street",
                "city": "Bengaluru",
                "state": "Karnataka",
                "pincode": "560001",
            },
            "delivery_address": {
                "recipient_name": "Test Receiver",
                "recipient_phone": "9876543211",
                "address_line": "456 Market Road",
                "city": "Mysuru",
                "state": "Karnataka",
                "pincode": "570001",
            },
            "pickup_schedule": {
                "pickup_date": date.today() + timedelta(days=1),
                "time_window_start": "10:00:00",
                "time_window_end": "12:00:00",
            },
        })

    @patch(
        "app.services.ekart_transaction.generate_awb_number",
        return_value="EK-1234567890ABCDEF-IN",
    )
    def test_successful_booking(self, mock_awb):
        def assign_shipment_id():
            shipment = self.db.add.call_args_list[0].args[0]
            shipment.shipment_id = 101

        self.db.flush.side_effect = assign_shipment_id

        shipment = execute_booking_transaction(
            self.db, self.booking, customer_id=1
        )

        self.assertEqual(self.db.add.call_count, 5)
        self.db.flush.assert_called_once()
        self.db.commit.assert_called_once()
        self.db.rollback.assert_not_called()

        self.assertEqual(shipment.shipment_id, 101)
        self.assertEqual(
            shipment.awb_number, "EK-1234567890ABCDEF-IN"
        )

        records = [
            call.args[0]
            for call in self.db.add.call_args_list
        ]

        for record in records[1:]:
            self.assertEqual(record.shipment_id, 101)

    def test_database_failure_rolls_back(self):
        self.db.flush.side_effect = RuntimeError(
            "Simulated database failure"
        )

        with self.assertRaises(RuntimeError):
            execute_booking_transaction(
                self.db, self.booking, customer_id=1
            )

        self.db.rollback.assert_called_once()
        self.db.commit.assert_not_called()

    def test_invalid_customer_id(self):
        with self.assertRaises(ValueError):
            execute_booking_transaction(
                self.db, self.booking, customer_id=0
            )

        self.db.add.assert_not_called()
        self.db.flush.assert_not_called()
        self.db.commit.assert_not_called()

    def test_commit_failure_rolls_back(self):
        """Rollback must occur if committing the booking fails."""

        def assign_shipment_id():
            shipment = self.db.add.call_args_list[0].args[0]
            shipment.shipment_id = 101

        self.db.flush.side_effect = assign_shipment_id

        self.db.commit.side_effect = RuntimeError(
            "Simulated commit failure"
        )

        with self.assertRaises(RuntimeError):
            execute_booking_transaction(
                self.db,
                self.booking,
                customer_id=1,
            )

        self.assertEqual(self.db.add.call_count, 5)
        self.db.flush.assert_called_once()
        self.db.commit.assert_called_once()
        self.db.rollback.assert_called_once()


if __name__ == "__main__":
    unittest.main()