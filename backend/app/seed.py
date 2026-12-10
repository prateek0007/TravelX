from pathlib import Path

from alembic import command
from alembic.config import Config
from sqlalchemy import select
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session

from app.models import Flight

BACKEND_DIR = Path(__file__).resolve().parent.parent

SAMPLE_FLIGHTS = [
    {"airline": "IndiGo", "origin": "Delhi", "destination": "Bangalore", "price": 4500},
    {"airline": "Air India", "origin": "Mumbai", "destination": "Delhi", "price": 5200},
    {"airline": "Vistara", "origin": "Delhi", "destination": "Mumbai", "price": 4800},
]


def run_migrations() -> None:
    """Bring the database tables up to date (same as `alembic upgrade head`)."""
    config = Config(str(BACKEND_DIR / "alembic.ini"))
    config.attributes["configure_logger"] = False
    command.upgrade(config, "head")


def seed_flights(bind: Engine) -> None:
    """Add the sample flights if the flights table is empty."""
    with Session(bind) as db:
        if db.scalar(select(Flight.id).limit(1)) is None:
            db.add_all(Flight(**data) for data in SAMPLE_FLIGHTS)
            db.commit()
