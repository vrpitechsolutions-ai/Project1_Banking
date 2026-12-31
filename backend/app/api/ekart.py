"""E-Kart courier API routes.

Booking and customer-specific endpoints remain disabled
until authentication and customer ownership are resolved.
"""

from fastapi import APIRouter

router = APIRouter(
    prefix="/api/v1/ekart",
    tags=["E-Kart Courier"],
)


@router.get("/health")
def ekart_health():
    """Check whether the E-Kart API router is available."""

    return {
        "service": "E-Kart Courier",
        "status": "ok",
    }