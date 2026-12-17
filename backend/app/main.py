from fastapi import FastAPI

app = FastAPI(
    title="Bharat Commerce & Pay",
    description="Banking Backend APIs",
    version="1.0.0"
)


@app.get("/")
def home():
    return {
        "message": "Banking Backend API is running successfully"
    }