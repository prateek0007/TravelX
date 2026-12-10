from datetime import date

from pydantic import BaseModel, Field, EmailStr, field_validator


class BookingRequest(BaseModel):
    flight_id: int
    passenger_name: str = Field(min_length=2, max_length=100)
    passenger_email: EmailStr
    seats: int = Field(ge=1, le=6)
    travel_date: date

    @field_validator("travel_date")
    @classmethod
    def travel_date_not_in_past(cls, value: date) -> date:
        if value < date.today():
            raise ValueError("Travel date cannot be in the past")
        return value
