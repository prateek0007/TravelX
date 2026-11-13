
from fastapi import APIRouter

router = APIRouter(
    prefix="/flights",
    tags=["Flights"]
)

# Temporary sample data
flights = [
    {
        "id": 1,
        "airline": "IndiGo",
        "origin": "Delhi",
        "destination": "Bangalore",
        "price": 4500
    },
    {
        "id": 2,
        "airline": "Air India",
        "origin": "Mumbai",
        "destination": "Delhi",
        "price": 5200
    },
    {
        "id": 3,
        "airline": "Vistara",
        "origin": "Delhi",
        "destination": "Mumbai",
        "price": 4800
    }
]


@router.get("/")
def search_flights(
    origin: str | None = None,
    destination: str | None = None
):
    results = flights

    if origin:
        results = [
            flight for flight in results
            if flight["origin"].lower() == origin.lower()
        ]

    if destination:
        results = [
            flight for flight in results
            if flight["destination"].lower() == destination.lower()
        ]

    return {
        "count": len(results),
        "flights": results
    }
