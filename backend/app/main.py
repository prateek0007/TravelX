
from fastapi import FastAPI, status
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware

from app.routers import bookings, flights, hotels, vehicles

from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from contextlib import asynccontextmanager

from app.database import engine
from app.seed import run_migrations, seed_all


@asynccontextmanager
async def lifespan(app: FastAPI):
    run_migrations()
    seed_all(engine)
    yield


app = FastAPI(
    title="TravelX API",
    description="Travel booking platform backend",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "X-Admin-Key"]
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
app.include_router(hotels.router)
app.include_router(vehicles.router)


@app.get("/health/db")
def database_health():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "status": "healthy",
            "database": "connected"
        }

    except SQLAlchemyError:
        return JSONResponse(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            content={
                "status": "unhealthy",
                "database": "disconnected"
            }
        )