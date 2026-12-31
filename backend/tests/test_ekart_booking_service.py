import unittest
from unittest.mock import MagicMock

from app.services.ekart_booking_service import create_courier_booking


class TestEkartBookingService(unittest.TestCase):

    def test_invalid_customer_id(self):
        db = MagicMock()
        booking = MagicMock()

        with self.assertRaises(ValueError):
            create_courier_booking(
                db=db,
                booking=booking,
                customer_id=0,
            )

        db.add.assert_not_called()
        db.commit.assert_not_called()

    def test_booking_writes_are_disabled(self):
        db = MagicMock()
        booking = MagicMock()

        with self.assertRaises(NotImplementedError):
            create_courier_booking(
                db=db,
                booking=booking,
                customer_id=25,
            )

        db.add.assert_not_called()
        db.flush.assert_not_called()
        db.commit.assert_not_called()


if __name__ == "__main__":
    unittest.main()