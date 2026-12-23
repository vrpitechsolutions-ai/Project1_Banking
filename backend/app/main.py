from fastapi import FastAPI
from app.api.wallet import router as wallet_router
app = FastAPI(
    title="Bharat Commerce & Pay",
    description="Banking Backend APIs",
    version="1.0.0"
)


app.include_router(wallet_router)

@app.get("/")
def home():
    return {
        "message": "Banking Backend API is running successfully"
    }