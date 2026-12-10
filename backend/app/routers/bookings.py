from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models import Booking, Flight
from app.schemas.booking import BookingRequest
from app.security import require_admin

router = APIRouter(
    prefix="/bookings",
    tags=["Bookings"]
)


@router.post("/")
def create_booking(booking: BookingRequest, db: Session = Depends(get_db)):
    if db.get(Flight, booking.flight_id) is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Flight {booking.flight_id} not found"
        )

    new_booking = Booking(
        flight_id=booking.flight_id,
        passenger_name=booking.passenger_name,
        passenger_email=booking.passenger_email,
        seats=booking.seats,
        travel_date=booking.travel_date
    )
    db.add(new_booking)
    db.commit()
    db.refresh(new_booking)

    return {
        "booking_id": new_booking.id,
        "flight_id": new_booking.flight_id,
        "passenger_name": new_booking.passenger_name,
        "passenger_email": new_booking.passenger_email,
        "seats": new_booking.seats,
        "travel_date": new_booking.travel_date,
        "status": new_booking.status
    }


@router.get("/", dependencies=[Depends(require_admin)])
def list_bookings(db: Session = Depends(get_db)):
    query = (
        select(Booking)
        .options(joinedload(Booking.flight))
        .order_by(Booking.created_at.desc())
    )

    results = [
        {
            "booking_id": booking.id,
            "passenger_name": booking.passenger_name,
            "passenger_email": booking.passenger_email,
            "seats": booking.seats,
            "travel_date": booking.travel_date,
            "status": booking.status,
            "created_at": booking.created_at,
            "flight": {
                "id": booking.flight.id,
                "airline": booking.flight.airline,
                "origin": booking.flight.origin,
                "destination": booking.flight.destination,
                "price": booking.flight.price
            },
            "total_price": booking.flight.price * booking.seats
        }
        for booking in db.scalars(query)
    ]

    return {
        "count": len(results),
        "bookings": results
    }
