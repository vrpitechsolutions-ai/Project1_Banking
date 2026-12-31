import importlib
import pkgutil

import app.models as models

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.auth import router as auth_router
from app.api.home import router as home_router
from app.api.support import router as support_router
from app.api.profile import router as profile_router, api as profile_api
from app.api.addresses import router as addresses_router

# Gift Card routers
from app.api import gift_card_brands
from app.api import gift_card_products
from app.api import gift_card_denominations
from app.api import gift_card_orders
from app.api import gift_card_discounts
from app.api import gift_card_deliveries
from app.api import gift_card_order_items
from app.api import gift_card_vouchers
from app.api import gift_card_bulk_orders

# E-Kart and Fintech routers
from app.api.ekart import router as ekart_router
from app.api.fintech import router as fintech_router

from app.core.config import frontend_url


# Register SQLAlchemy models
for module in pkgutil.iter_modules(models._path_):
    importlib.import_module("app.models." + module.name)


app = FastAPI(
    title="Bharat Commerce & Pay",
    description="Banking Backend APIs",
    version="1.0.0",
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[frontend_url],
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)


# Register API routers
for router in (
    auth_router,
    home_router,
    support_router,
    profile_router,
    profile_api,
    addresses_router,
    ekart_router,
    fintech_router,

    # Gift Card APIs
    gift_card_brands.router,
    gift_card_products.router,
    gift_card_denominations.router,
    gift_card_orders.router,
    gift_card_discounts.router,
    gift_card_deliveries.router,
    gift_card_order_items.router,
    gift_card_vouchers.router,
    gift_card_bulk_orders.router,
):
    app.include_router(router)


@app.get("/")
def home():
    return {"message": "Banking Backend API is running successfully"}