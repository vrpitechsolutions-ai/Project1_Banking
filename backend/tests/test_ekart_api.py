"""Tests for the E-Kart API health endpoint."""

import unittest

from app.main import app
from app.api.ekart import ekart_health


class TestEkartAPI(unittest.TestCase):

    def test_health_response(self):
        response = ekart_health()

        self.assertEqual(
            response,
            {
                "service": "E-Kart Courier",
                "status": "ok",
            },
        )

    def test_health_route_registered(self):
        paths = app.openapi()["paths"]

        self.assertIn(
            "/api/v1/ekart/health",
            paths,
        )

        self.assertIn(
            "get",
            paths["/api/v1/ekart/health"],
        )


if __name__ == "__main__":
    unittest.main()
