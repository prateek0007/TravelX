from fastapi import FastAPI
from app.routers import flights, bookings

app = FastAPI(
    title="TravelX API",
    description="Travel booking platform backend",
    version="1.0.0"
)


@app.get("/")
def home():
    return {
        "message": "Welcome to TravelX API",
        "status": "running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }

app.include_router(flights.router)
app.include_router(bookings.router)