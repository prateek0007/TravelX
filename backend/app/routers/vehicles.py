from collections import defaultdict
from datetime import date, timedelta
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload

from app.availability import check_dates, peak_usage
from app.database import get_db
from app.models import Vehicle, VehicleBooking
from app.schemas.vehicle import VehicleBookingRequest
from app.security import require_admin

router = APIRouter(
    prefix="/vehicles",
    tags=["Vehicles"]
)

ONE_DAY = timedelta(days=1)


def units_left(
    db: Session, vehicles: list[Vehicle], pickup_date: date, return_date: date
) -> dict[int, int]:
    """Units free for the whole rental, by vehicle id.

    The return day counts as rented, so a vehicle is free again the day after.
    """
    overlapping = db.scalars(
        select(VehicleBooking).where(
            VehicleBooking.vehicle_id.in_([vehicle.id for vehicle in vehicles]),
            VehicleBooking.status == "CONFIRMED",
            VehicleBooking.pickup_date <= return_date,
            VehicleBooking.return_date >= pickup_date
        )
    )

    booked = defaultdict(list)
    for booking in overlapping:
        booked[booking.vehicle_id].append(
            (booking.pickup_date, booking.return_date + ONE_DAY, 1)
        )

    return {
        vehicle.id: max(
            0,
            vehicle.total_units
            - peak_usage(booked[vehicle.id], pickup_date, return_date + ONE_DAY)
        )
        for vehicle in vehicles
    }


@router.get("/")
def search_vehicles(
    type: Literal["car", "bike"] | None = None,
    city: str | None = None,
    pickup_date: date | None = None,
    return_date: date | None = None,
    db: Session = Depends(get_db)
):
    """List vehicles. With both dates, each one also says how many are left."""
    if (pickup_date is None) != (return_date is None):
        raise HTTPException(
            status_code=422, detail="Send both pickup_date and return_date, or neither"
        )

    if pickup_date and return_date:
        try:
            check_dates(pickup_date, return_date)
        except ValueError as error:
            raise HTTPException(status_code=422, detail=str(error)) from error

    query = select(Vehicle).order_by(Vehicle.price_per_day, Vehicle.id)
    if type:
        query = query.where(Vehicle.type == type)
    if city:
        query = query.where(func.lower(Vehicle.city) == city.strip().lower())

    vehicles = list(db.scalars(query))
    left = (
        units_left(db, vehicles, pickup_date, return_date)
        if pickup_date and return_date else {}
    )

    return {
        "count": len(vehicles),
        "vehicles": [
            {
                "id": vehicle.id,
                "type": vehicle.type,
                "name": vehicle.name,
                "category": vehicle.category,
                "city": vehicle.city,
                "seats": vehicle.seats,
                "transmission": vehicle.transmission,
                "fuel": vehicle.fuel,
                "price_per_day": vehicle.price_per_day,
                "units_left": left.get(vehicle.id)
            }
            for vehicle in vehicles
        ]
    }


@router.post("/bookings/")
def create_vehicle_booking(
    booking: VehicleBookingRequest, db: Session = Depends(get_db)
):
    # Lock the vehicle row so two people cannot take the last one at once.
    vehicle = db.scalar(
        select(Vehicle).where(Vehicle.id == booking.vehicle_id).with_for_update()
    )
    if vehicle is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Vehicle {booking.vehicle_id} not found"
        )

    left = units_left(db, [vehicle], booking.pickup_date, booking.return_date)
    if left[vehicle.id] < 1:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"This {vehicle.type} is fully booked for these dates"
        )

    days = (booking.return_date - booking.pickup_date).days + 1
    new_booking = VehicleBooking(
        vehicle_id=vehicle.id,
        customer_name=booking.customer_name,
        customer_email=booking.customer_email,
        licence_number=booking.licence_number,
        pickup_date=booking.pickup_date,
        return_date=booking.return_date,
        total_price=vehicle.price_per_day * days
    )
    db.add(new_booking)
    db.commit()
    db.refresh(new_booking)

    return {
        "booking_id": new_booking.id,
        "vehicle_id": new_booking.vehicle_id,
        "customer_name": new_booking.customer_name,
        "customer_email": new_booking.customer_email,
        "pickup_date": new_booking.pickup_date,
        "return_date": new_booking.return_date,
        "days": days,
        "total_price": new_booking.total_price,
        "status": new_booking.status
    }


@router.get("/bookings/", dependencies=[Depends(require_admin)])
def list_vehicle_bookings(db: Session = Depends(get_db)):
    query = (
        select(VehicleBooking)
        .options(joinedload(VehicleBooking.vehicle))
        .order_by(VehicleBooking.created_at.desc())
    )

    results = [
        {
            "booking_id": booking.id,
            "customer_name": booking.customer_name,
            "customer_email": booking.customer_email,
            "licence_number": booking.licence_number,
            "pickup_date": booking.pickup_date,
            "return_date": booking.return_date,
            "total_price": booking.total_price,
            "status": booking.status,
            "created_at": booking.created_at,
            "vehicle": {
                "id": booking.vehicle.id,
                "type": booking.vehicle.type,
                "name": booking.vehicle.name,
                "city": booking.vehicle.city
            }
        }
        for booking in db.scalars(query)
    ]

    return {
        "count": len(results),
        "bookings": results
    }
