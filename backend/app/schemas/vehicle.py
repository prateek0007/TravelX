import re
from datetime import date

from pydantic import BaseModel, EmailStr, Field, field_validator, model_validator

from app.availability import check_dates


class VehicleBookingRequest(BaseModel):
    vehicle_id: int
    customer_name: str = Field(min_length=2, max_length=100)
    customer_email: EmailStr
    licence_number: str = Field(max_length=30)
    is_adult: bool
    pickup_date: date
    return_date: date

    @field_validator("licence_number")
    @classmethod
    def clean_licence_number(cls, value: str) -> str:
        # People type these with spaces and dashes, e.g. "DL-14 20110012345".
        # Only the shape is checked, so licences from other countries work too.
        cleaned = re.sub(r"[\s-]", "", value).upper()
        if not re.fullmatch(r"(?=.*[0-9])[A-Z0-9]{6,20}", cleaned):
            raise ValueError("Enter a valid driving licence number")
        return cleaned

    @field_validator("is_adult")
    @classmethod
    def must_be_adult(cls, value: bool) -> bool:
        if not value:
            raise ValueError("You must be 18 or over to rent a vehicle")
        return value

    @model_validator(mode="after")
    def dates_are_valid(self):
        check_dates(self.pickup_date, self.return_date)
        return self
