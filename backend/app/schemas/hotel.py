from datetime import date

from pydantic import BaseModel, EmailStr, Field, model_validator

from app.availability import check_dates


def check_stay(check_in: date, check_out: date) -> None:
    check_dates(check_in, check_out)
    if check_out == check_in:
        raise ValueError("Check-out must be after check-in")


class HotelBookingRequest(BaseModel):
    hotel_id: int
    guest_name: str = Field(min_length=2, max_length=100)
    guest_email: EmailStr
    check_in: date
    check_out: date
    rooms: int = Field(ge=1, le=5)
    guests: int = Field(ge=1, le=15)

    @model_validator(mode="after")
    def dates_are_valid(self):
        check_stay(self.check_in, self.check_out)
        return self
