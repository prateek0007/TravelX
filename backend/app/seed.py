from pathlib import Path

from alembic import command
from alembic.config import Config
from sqlalchemy import select
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session

from app.models import Flight, Hotel, Vehicle

BACKEND_DIR = Path(__file__).resolve().parent.parent

SAMPLE_FLIGHTS = [
    {"airline": "IndiGo", "origin": "Delhi", "destination": "Bangalore", "price": 4500},
    {"airline": "Air India", "origin": "Mumbai", "destination": "Delhi", "price": 5200},
    {"airline": "Vistara", "origin": "Delhi", "destination": "Mumbai", "price": 4800},
]

# These hotels are made up, so nobody thinks they booked a real one.
HOTEL_FIELDS = (
    "name", "city", "area", "stars", "amenities",
    "guests_per_room", "price_per_night", "total_rooms",
)
SAMPLE_HOTELS = [dict(zip(HOTEL_FIELDS, row)) for row in [
    ("Lotus Court", "Delhi", "Karol Bagh", 3, "Wi-Fi, Breakfast", 2, 2400, 8),
    ("The Amber Residency", "Delhi", "Connaught Place", 4, "Wi-Fi, Breakfast, Gym", 3, 5600, 6),
    ("Rajpath Grand", "Delhi", "Aerocity", 5, "Wi-Fi, Breakfast, Pool, Spa", 3, 11500, 4),
    ("Harbour Inn", "Mumbai", "Andheri East", 3, "Wi-Fi, Airport shuttle", 2, 3200, 8),
    ("Seabreeze Suites", "Mumbai", "Bandra West", 4, "Wi-Fi, Breakfast, Gym", 3, 7400, 5),
    ("The Marine Crown", "Mumbai", "Marine Drive", 5, "Wi-Fi, Breakfast, Pool", 3, 14800, 3),
    ("Garden City Stay", "Bangalore", "Koramangala", 3, "Wi-Fi, Breakfast", 2, 2600, 8),
    ("Silverleaf Hotel", "Bangalore", "Indiranagar", 4, "Wi-Fi, Breakfast, Gym", 3, 5900, 6),
    ("The Cubbon Palace", "Bangalore", "MG Road", 5, "Wi-Fi, Breakfast, Pool, Spa", 3, 12200, 4),
]]

# Every city gets the same set of cars and bikes.
VEHICLE_FIELDS = (
    "type", "name", "category", "seats", "transmission", "fuel",
    "price_per_day", "total_units",
)
VEHICLE_MODELS = [dict(zip(VEHICLE_FIELDS, row)) for row in [
    ("car", "Maruti Suzuki Swift", "Hatchback", 5, "Manual", "Petrol", 1500, 4),
    ("car", "Honda City", "Sedan", 5, "Automatic", "Petrol", 2400, 3),
    ("car", "Hyundai Creta", "SUV", 5, "Automatic", "Diesel", 3000, 3),
    ("car", "Toyota Innova Crysta", "MPV", 7, "Manual", "Diesel", 3900, 2),
    ("bike", "Honda Activa", "Scooter", 2, "Automatic", "Petrol", 450, 6),
    ("bike", "Bajaj Pulsar 150", "Commuter", 2, "Manual", "Petrol", 650, 4),
    ("bike", "Royal Enfield Classic 350", "Cruiser", 2, "Manual", "Petrol", 1200, 3),
]]
SAMPLE_VEHICLES = [
    {**model, "city": city}
    for city in ("Delhi", "Mumbai", "Bangalore")
    for model in VEHICLE_MODELS
]


def run_migrations() -> None:
    """Bring the database tables up to date (same as `alembic upgrade head`)."""
    config = Config(str(BACKEND_DIR / "alembic.ini"))
    config.attributes["configure_logger"] = False
    command.upgrade(config, "head")


def seed_all(bind: Engine) -> None:
    """Add the sample rows to each of these tables that is still empty."""
    with Session(bind) as db:
        for model, rows in (
            (Flight, SAMPLE_FLIGHTS),
            (Hotel, SAMPLE_HOTELS),
            (Vehicle, SAMPLE_VEHICLES),
        ):
            if db.scalar(select(model.id).limit(1)) is None:
                db.add_all(model(**data) for data in rows)
        db.commit()
