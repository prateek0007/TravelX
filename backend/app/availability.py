from collections.abc import Iterable
from datetime import date, timedelta

MAX_STAY_DAYS = 30
MAX_ADVANCE_DAYS = 365


def check_dates(start: date, end: date) -> None:
    """Rules shared by hotel stays and vehicle rentals. Raises ValueError."""
    today = date.today()

    if start < today:
        raise ValueError("Dates cannot be in the past")
    if end < start:
        raise ValueError("The end date cannot be before the start date")
    if (end - start).days > MAX_STAY_DAYS:
        raise ValueError(f"Start and end can be at most {MAX_STAY_DAYS} days apart")
    if end > today + timedelta(days=MAX_ADVANCE_DAYS):
        raise ValueError(f"Bookings open {MAX_ADVANCE_DAYS} days in advance")


def peak_usage(
    bookings: Iterable[tuple[date, date, int]], start: date, end: date
) -> int:
    """Most units in use on any single day from start up to, not including, end.

    Each booking is (first day, day it is free again, units). Counting per day
    matters: two bookings on different days can share the same unit.
    """
    bookings = list(bookings)
    days = (start + timedelta(days=i) for i in range((end - start).days))
    return max(
        (
            sum(units for first, free, units in bookings if first <= day < free)
            for day in days
        ),
        default=0,
    )
