from fastapi import FastAPI
from app.api.auth import router as auth_router

app = FastAPI(
    title="Bharat Commerce & Pay",
    description="Banking Backend APIs",
    version="1.0.0"
)

app.include_router(auth_router)


@app.get("/")
def home():
    return {
        "message": "Banking Backend API is running successfully"
    }