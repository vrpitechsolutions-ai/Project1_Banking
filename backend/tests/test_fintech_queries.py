from app.api.fintech import get_gold_holding, get_latest_gold_price
from app.models.dashboard import GoldHolding, GoldQuote
import unittest
from datetime import datetime
from unittest.mock import MagicMock

from sqlalchemy.sql import operators

from app.api.fintech import (
    get_wallet_snapshot,
    get_credit_offers,
    get_autopay_mandates,
)

from app.models.dashboard import (
    WalletSnapshot,
    CreditOffer,
    AutopayMandate,
)


class TestFintechQueries(unittest.TestCase):

    def test_basic_setup(self):
        self.assertEqual(2 + 2, 4)

    def test_wallet_query_filters_by_user_id(self):
        db = MagicMock()
        wallet = MagicMock()

        db.query.return_value.filter.return_value.first.return_value = wallet

        result = get_wallet_snapshot(db, user_id=1)

        db.query.assert_called_once_with(WalletSnapshot)
        db.query.return_value.filter.assert_called_once()

        self.assertIs(result, wallet)

    def test_wallet_query_uses_correct_user_id(self):
        db = MagicMock()

        get_wallet_snapshot(db, user_id=25)

        condition = db.query.return_value.filter.call_args.args[0]

        self.assertIs(condition.operator, operators.eq)
        self.assertEqual(condition.left.key, "user_id")
        self.assertEqual(condition.right.value, 25)

    def test_credit_offers_filter_user_and_expiry(self):
        db = MagicMock()
        db.query.return_value.filter.return_value.all.return_value = []

        result = get_credit_offers(db, user_id=25)

        db.query.assert_called_once_with(CreditOffer)

        conditions = db.query.return_value.filter.call_args.args

        self.assertEqual(len(conditions), 2)

        user_condition, expiry_condition = conditions

        self.assertIs(user_condition.operator, operators.eq)
        self.assertEqual(user_condition.left.key, "user_id")
        self.assertEqual(user_condition.right.value, 25)

        self.assertIs(expiry_condition.operator, operators.gt)
        self.assertEqual(
            expiry_condition.left.key,
            "offer_expiry_date_time"
        )
        self.assertIsInstance(
            expiry_condition.right.value,
            datetime
        )
        self.assertIsNotNone(
            expiry_condition.right.value.tzinfo
        )

        self.assertEqual(result, [])

    def test_autopay_mandates_filter_by_user_id(self):
        db = MagicMock()
        db.query.return_value.filter.return_value.all.return_value = []

        result = get_autopay_mandates(db, user_id=25)

        db.query.assert_called_once_with(AutopayMandate)

        condition = db.query.return_value.filter.call_args.args[0]

        self.assertIs(condition.operator, operators.eq)
        self.assertEqual(condition.left.key, "user_id")
        self.assertEqual(condition.right.value, 25)

        self.assertEqual(result, [])

    def test_gold_holding_filters_by_user_id(self):
        db = MagicMock()
        db.query.return_value.filter.return_value.first.return_value = None

        result = get_gold_holding(db, user_id=25)

        db.query.assert_called_once_with(GoldHolding)

        condition = db.query.return_value.filter.call_args.args[0]

        self.assertIs(condition.operator, operators.eq)
        self.assertEqual(condition.left.key, "user_id")
        self.assertEqual(condition.right.value, 25)

        self.assertIsNone(result)

    def test_latest_gold_price_ordering(self):
        db = MagicMock()
        db.query.return_value.order_by.return_value.first.return_value = None

        result = get_latest_gold_price(db)

        db.query.assert_called_once_with(GoldQuote)

        ordering = db.query.return_value.order_by.call_args.args[0]

        self.assertEqual(ordering.element.key, "price_date_time")
        self.assertEqual(ordering.modifier, operators.desc_op)

        self.assertIsNone(result)
if __name__ == "__main__":
    unittest.main()