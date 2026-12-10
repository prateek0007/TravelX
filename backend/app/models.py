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
