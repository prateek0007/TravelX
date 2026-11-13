
from fastapi import APIRouter, HTTPException
from uuid import uuid4

from app.schemas.booking import BookingRequest

router = APIRouter(
    prefix="/bookings",
    tags=["Bookings"]
)


@router.post("/")
def create_booking(booking: BookingRequest):

    booking_id = str(uuid4())

    return {
        "booking_id": booking_id,
        "flight_id": booking.flight_id,
        "passenger_name": booking.passenger_name,
        "passenger_email": booking.passenger_email,
        "seats": booking.seats,
        "status": "CONFIRMED"
    }
