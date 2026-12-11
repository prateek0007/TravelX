from datetime import date, datetime, timezone
from uuid import uuid4

from sqlalchemy import Date, DateTime, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Flight(Base):
    __tablename__ = "flights"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    airline: Mapped[str] = mapped_column(String(100))
    origin: Mapped[str] = mapped_column(String(100), index=True)
    destination: Mapped[str] = mapped_column(String(100), index=True)
    price: Mapped[int] = mapped_column(Integer)

    bookings: Mapped[list["Booking"]] = relationship(back_populates="flight")


class Booking(Base):
    __tablename__ = "bookings"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid4())
    )
    flight_id: Mapped[int] = mapped_column(ForeignKey("flights.id"), index=True)
    passenger_name: Mapped[str] = mapped_column(String(100))
    passenger_email: Mapped[str] = mapped_column(String(255))
    seats: Mapped[int] = mapped_column(Integer)
    travel_date: Mapped[date] = mapped_column(Date)
    status: Mapped[str] = mapped_column(String(20), default="CONFIRMED")
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )

    flight: Mapped[Flight] = relationship(back_populates="bookings")


class Hotel(Base):
    __tablename__ = "hotels"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(100))
    city: Mapped[str] = mapped_column(String(100), index=True)
    area: Mapped[str] = mapped_column(String(100))
    stars: Mapped[int] = mapped_column(Integer)
    amenities: Mapped[str] = mapped_column(String(255))
    guests_per_room: Mapped[int] = mapped_column(Integer)
    price_per_night: Mapped[int] = mapped_column(Integer)
    total_rooms: Mapped[int] = mapped_column(Integer)

    bookings: Mapped[list["HotelBooking"]] = relationship(back_populates="hotel")


class HotelBooking(Base):
    __tablename__ = "hotel_bookings"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid4())
    )
    hotel_id: Mapped[int] = mapped_column(ForeignKey("hotels.id"), index=True)
    guest_name: Mapped[str] = mapped_column(String(100))
    guest_email: Mapped[str] = mapped_column(String(255))
    check_in: Mapped[date] = mapped_column(Date)
    check_out: Mapped[date] = mapped_column(Date)
    rooms: Mapped[int] = mapped_column(Integer)
    guests: Mapped[int] = mapped_column(Integer)
    # Saved with the booking so later price changes do not alter it.
    total_price: Mapped[int] = mapped_column(Integer)
    status: Mapped[str] = mapped_column(String(20), default="CONFIRMED")
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )

    hotel: Mapped[Hotel] = relationship(back_populates="bookings")


class Vehicle(Base):
    """A car or bike model that can be rented in one city."""

    __tablename__ = "vehicles"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    type: Mapped[str] = mapped_column(String(10))  # "car" or "bike"
    name: Mapped[str] = mapped_column(String(100))
    category: Mapped[str] = mapped_column(String(50))
    city: Mapped[str] = mapped_column(String(100), index=True)
    seats: Mapped[int] = mapped_column(Integer)
    transmission: Mapped[str] = mapped_column(String(20))
    fuel: Mapped[str] = mapped_column(String(20))
    price_per_day: Mapped[int] = mapped_column(Integer)
    total_units: Mapped[int] = mapped_column(Integer)

    bookings: Mapped[list["VehicleBooking"]] = relationship(back_populates="vehicle")


class VehicleBooking(Base):
    __tablename__ = "vehicle_bookings"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid4())
    )
    vehicle_id: Mapped[int] = mapped_column(ForeignKey("vehicles.id"), index=True)
    customer_name: Mapped[str] = mapped_column(String(100))
    customer_email: Mapped[str] = mapped_column(String(255))
    licence_number: Mapped[str] = mapped_column(String(20))
    pickup_date: Mapped[date] = mapped_column(Date)
    return_date: Mapped[date] = mapped_column(Date)
    total_price: Mapped[int] = mapped_column(Integer)
    status: Mapped[str] = mapped_column(String(20), default="CONFIRMED")
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )

    vehicle: Mapped[Vehicle] = relationship(back_populates="bookings")
