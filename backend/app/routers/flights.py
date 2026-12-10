from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Flight

router = APIRouter(
    prefix="/flights",
    tags=["Flights"]
)


@router.get("/")
def search_flights(
    origin: str | None = None,
    destination: str | None = None,
    db: Session = Depends(get_db)
):
    query = select(Flight).order_by(Flight.id)

    if origin:
        query = query.where(func.lower(Flight.origin) == origin.strip().lower())

    if destination:
        query = query.where(
            func.lower(Flight.destination) == destination.strip().lower()
        )

    results = [
        {
            "id": flight.id,
            "airline": flight.airline,
            "origin": flight.origin,
            "destination": flight.destination,
            "price": flight.price
        }
        for flight in db.scalars(query)
    ]

    return {
        "count": len(results),
        "flights": results
    }
