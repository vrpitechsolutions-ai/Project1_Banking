import importlib
import pkgutil

import app.models as models
from app.api.payments_transfers import router as payments_router

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.auth import router as auth_router
from app.api.home import router as home_router
from app.api.support import router as support_router
from app.api.profile import router as profile_router, api as profile_api
from app.api.addresses import router as addresses_router

# E-Kart and Fintech routers
from app.api.ekart import router as ekart_router
from app.api.fintech import router as fintech_router

from app.core.config import frontend_url


# Register SQLAlchemy models
for module in pkgutil.iter_modules(models.__path__):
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
):
    app.include_router(router)


app.include_router(payments_router)


@app.get("/")
def home():
    return {"message": "Banking Backend API is running successfully"}