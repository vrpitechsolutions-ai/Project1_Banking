import re

from app.services.ekart_service import generate_awb_number
import unittest
from unittest.mock import MagicMock

from sqlalchemy.sql import operators

from app.models.courier_shipments import CourierShipment
from app.models.courier_tracking_events import CourierTrackingEvent

from app.services.ekart_service import (
    get_shipment_by_awb,
    get_tracking_history,
)


class TestEkartQueries(unittest.TestCase):

    def test_shipment_lookup_by_awb(self):
        db = MagicMock()
        shipment = MagicMock()

        db.query.return_value.filter.return_value.first.return_value = shipment

        result = get_shipment_by_awb(
            db,
            awb_number="EK-92041-IN"
        )

        db.query.assert_called_once_with(CourierShipment)

        condition = db.query.return_value.filter.call_args.args[0]

        self.assertIs(condition.operator, operators.eq)
        self.assertEqual(condition.left.key, "awb_number")
        self.assertEqual(condition.right.value, "EK-92041-IN")

        self.assertIs(result, shipment)

    def test_shipment_not_found(self):
        db = MagicMock()

        db.query.return_value.filter.return_value.first.return_value = None

        result = get_shipment_by_awb(
            db,
            awb_number="EK-NOT-FOUND"
        )

        self.assertIsNone(result)

    def test_tracking_history_filters_and_orders(self):
        db = MagicMock()
        events = [MagicMock(), MagicMock()]

        db.query.return_value.filter.return_value.order_by.return_value.all.return_value = events

        result = get_tracking_history(db, shipment_id=25)

        db.query.assert_called_once_with(CourierTrackingEvent)

        condition = db.query.return_value.filter.call_args.args[0]

        self.assertIs(condition.operator, operators.eq)
        self.assertEqual(condition.left.key, "shipment_id")
        self.assertEqual(condition.right.value, 25)

        order_expression = (
            db.query.return_value.filter.return_value
            .order_by.call_args.args[0]
        )

        self.assertEqual(
            order_expression.element.key,
            "event_timestamp"
        )

        self.assertIs(
            order_expression.modifier,
            operators.desc_op
        )

        self.assertIs(result, events)

    def test_pickup_schedule_filters_and_orders(self):
        from app.models.courier_pickup_schedules import CourierPickupSchedule
        from app.services.ekart_service import get_pickup_schedule

        db = MagicMock()
        schedule = MagicMock()

        db.query.return_value.filter.return_value.order_by.return_value.first.return_value = schedule

        result = get_pickup_schedule(db, shipment_id=25)

        # Verify the correct model
        db.query.assert_called_once_with(CourierPickupSchedule)

        # Verify shipment filtering
        condition = db.query.return_value.filter.call_args.args[0]

        self.assertIs(condition.operator, operators.eq)
        self.assertEqual(condition.left.key, "shipment_id")
        self.assertEqual(condition.right.value, 25)

        # Verify latest schedule ordering
        order_expression = (
            db.query.return_value.filter.return_value
            .order_by.call_args.args[0]
        )

        self.assertEqual(
            order_expression.element.key,
            "schedule_id"
        )

        self.assertIs(
            order_expression.modifier,
            operators.desc_op
        )

        # Verify returned schedule
        self.assertIs(result, schedule)


    def test_awb_number_format(self):
        awb = generate_awb_number()

        self.assertRegex(
            awb,
            r"^EK-[0-9A-F]{16}-IN$"
        )

    def test_awb_numbers_are_different(self):
        awb1 = generate_awb_number()
        awb2 = generate_awb_number()

        self.assertNotEqual(awb1, awb2)


if __name__ == "__main__":
    unittest.main()