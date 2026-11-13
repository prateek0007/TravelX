
from pydantic import BaseModel, Field, EmailStr


class BookingRequest(BaseModel):
    flight_id: int
    passenger_name: str = Field(min_length=2, max_length=100)
    passenger_email: EmailStr
    seats: int = Field(ge=1, le=6)
