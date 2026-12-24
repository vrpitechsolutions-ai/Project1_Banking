from fastapi import FastAPI
from contextlib import asynccontextmanager 

from fastapi.middleware.cors import CORSMiddleware 
from app.api.auth import router as auth_router 
from app.api.home import router as home_router 
from app.core.config import frontend_url 
from app.db.session import Base , SessionLocal , engine
from app.models import home as home_models 
from app.models import user as user_models
from app.services.home_services import seed_home_data


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_home_data(db)
    finally:
        db.close()    
    yield    

from app.api.auth import router as auth_router

app = FastAPI(
    title="Bharat Commerce & Pay",
    description="Banking Backend APIs",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[frontend_url],
    allow_credentials=False,
    allow_methods=["GET" , "POST" , "PATCH" , "DELETE"],
    allow_headers= ["Authorization","Content-type"],
)

app.include_router(auth_router)
app.include_router(home_router)
app.include_router(auth_router)


@app.get("/")
def home():
    return {
        "message": "Banking Backend API is running successfully"
    }



