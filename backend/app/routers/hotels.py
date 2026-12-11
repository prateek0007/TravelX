from collections import defaultdict
from datetime import date

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload

from app.availability import peak_usage
from app.database import get_db
from app.models import Hotel, HotelBooking
from app.schemas.hotel import HotelBookingRequest, check_stay
from app.security import require_admin

router = APIRouter(
    prefix="/hotels",
    tags=["Hotels"]
)


def rooms_left(
    db: Session, hotels: list[Hotel], check_in: date, check_out: date
) -> dict[int, int]:
    """Rooms free for the whole stay, by hotel id.

    A room is free again on the day its guests check out.
    """
    overlapping = db.scalars(
        select(HotelBooking).where(
            HotelBooking.hotel_id.in_([hotel.id for hotel in hotels]),
            HotelBooking.status == "CONFIRMED",
            HotelBooking.check_in < check_out,
            HotelBooking.check_out > check_in
        )
    )

    booked = defaultdict(list)
    for booking in overlapping:
        booked[booking.hotel_id].append(
            (booking.check_in, booking.check_out, booking.rooms)
        )

    return {
        hotel.id: max(
            0, hotel.total_rooms - peak_usage(booked[hotel.id], check_in, check_out)
        )
        for hotel in hotels
    }


@router.get("/")
def search_hotels(
    city: str | None = None,
    check_in: date | None = None,
    check_out: date | None = None,
    db: Session = Depends(get_db)
):
    """List hotels. With both dates, each one also says how many rooms are left."""
    if (check_in is None) != (check_out is None):
        raise HTTPException(
            status_code=422, detail="Send both check_in and check_out, or neither"
        )

    if check_in and check_out:
        try:
            check_stay(check_in, check_out)
        except ValueError as error:
            raise HTTPException(status_code=422, detail=str(error)) from error

    query = select(Hotel).order_by(Hotel.price_per_night, Hotel.id)
    if city:
        query = query.where(func.lower(Hotel.city) == city.strip().lower())

    hotels = list(db.scalars(query))
    left = (
        rooms_left(db, hotels, check_in, check_out) if check_in and check_out else {}
    )

    return {
        "count": len(hotels),
        "hotels": [
            {
                "id": hotel.id,
                "name": hotel.name,
                "city": hotel.city,
                "area": hotel.area,
                "stars": hotel.stars,
                "amenities": hotel.amenities,
                "guests_per_room": hotel.guests_per_room,
                "price_per_night": hotel.price_per_night,
                "rooms_left": left.get(hotel.id)
            }
            for hotel in hotels
        ]
    }


@router.post("/bookings/")
def create_hotel_booking(
    booking: HotelBookingRequest, db: Session = Depends(get_db)
):
    # Lock the hotel row so two people cannot take the last room at once.
    hotel = db.scalar(
        select(Hotel).where(Hotel.id == booking.hotel_id).with_for_update()
    )
    if hotel is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Hotel {booking.hotel_id} not found"
        )

    if booking.guests > booking.rooms * hotel.guests_per_room:
        raise HTTPException(
            status_code=422,
            detail=f"{hotel.name} allows {hotel.guests_per_room} guests per room. "
                   "Please add more rooms."
        )

    left = rooms_left(db, [hotel], booking.check_in, booking.check_out)[hotel.id]
    if booking.rooms > left:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Only {left} room(s) left for these dates"
            if left else "This hotel is fully booked for these dates"
        )

    nights = (booking.check_out - booking.check_in).days
    new_booking = HotelBooking(
        hotel_id=hotel.id,
        guest_name=booking.guest_name,
        guest_email=booking.guest_email,
        check_in=booking.check_in,
        check_out=booking.check_out,
        rooms=booking.rooms,
        guests=booking.guests,
        total_price=hotel.price_per_night * nights * booking.rooms
    )
    db.add(new_booking)
    db.commit()
    db.refresh(new_booking)

    return {
        "booking_id": new_booking.id,
        "hotel_id": new_booking.hotel_id,
        "guest_name": new_booking.guest_name,
        "guest_email": new_booking.guest_email,
        "check_in": new_booking.check_in,
        "check_out": new_booking.check_out,
        "nights": nights,
        "rooms": new_booking.rooms,
        "guests": new_booking.guests,
        "total_price": new_booking.total_price,
        "status": new_booking.status
    }


@router.get("/bookings/", dependencies=[Depends(require_admin)])
def list_hotel_bookings(db: Session = Depends(get_db)):
    query = (
        select(HotelBooking)
        .options(joinedload(HotelBooking.hotel))
        .order_by(HotelBooking.created_at.desc())
    )

    results = [
        {
            "booking_id": booking.id,
            "guest_name": booking.guest_name,
            "guest_email": booking.guest_email,
            "check_in": booking.check_in,
            "check_out": booking.check_out,
            "rooms": booking.rooms,
            "guests": booking.guests,
            "total_price": booking.total_price,
            "status": booking.status,
            "created_at": booking.created_at,
            "hotel": {
                "id": booking.hotel.id,
                "name": booking.hotel.name,
                "city": booking.hotel.city
            }
        }
        for booking in db.scalars(query)
    ]

    return {
        "count": len(results),
        "bookings": results
    }
