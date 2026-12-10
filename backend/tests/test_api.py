
from datetime import date, timedelta

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)

TOMORROW = (date.today() + timedelta(days=1)).isoformat()


def test_home():
    response = client.get("/")

    assert response.status_code == 200
    assert response.json()["status"] == "running"


def test_health():
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


def test_flight_search():
    response = client.get("/flights/")

    assert response.status_code == 200
    assert response.json()["count"] == 3


def test_flight_filter():
    response = client.get(
        "/flights/?origin=Delhi&destination=Bangalore"
    )

    assert response.status_code == 200
    assert response.json()["count"] == 1


def test_booking_validation():
    response = client.post(
        "/bookings/",
        json={
            "flight_id": 1,
            "passenger_name": "Prateek Mall",
            "passenger_email": "prateek@example.com",
            "seats": 2,
            "travel_date": TOMORROW
        }
    )

    assert response.status_code == 200
    assert response.json()["status"] == "CONFIRMED"


def test_invalid_booking():
    response = client.post(
        "/bookings/",
        json={
            "flight_id": 1,
            "passenger_name": "Prateek Mall",
            "passenger_email": "prateek@example.com",
            "seats": 10,
            "travel_date": TOMORROW
        }
    )

    assert response.status_code == 422


def test_booking_unknown_flight():
    response = client.post(
        "/bookings/",
        json={
            "flight_id": 999,
            "passenger_name": "Prateek Mall",
            "passenger_email": "prateek@example.com",
            "seats": 1,
            "travel_date": TOMORROW
        }
    )

    assert response.status_code == 404


def test_booking_is_saved():
    from app.models import Booking
    from tests.conftest import TestingSessionLocal

    response = client.post(
        "/bookings/",
        json={
            "flight_id": 2,
            "passenger_name": "Saved Passenger",
            "passenger_email": "saved@example.com",
            "seats": 3,
            "travel_date": TOMORROW
        }
    )
    booking_id = response.json()["booking_id"]

    with TestingSessionLocal() as db:
        saved = db.get(Booking, booking_id)

    assert saved is not None
    assert saved.seats == 3
    assert saved.flight_id == 2


def test_booking_past_date_rejected():
    response = client.post(
        "/bookings/",
        json={
            "flight_id": 1,
            "passenger_name": "Prateek Mall",
            "passenger_email": "prateek@example.com",
            "seats": 1,
            "travel_date": (date.today() - timedelta(days=1)).isoformat()
        }
    )

    assert response.status_code == 422


def test_booking_returns_travel_date():
    response = client.post(
        "/bookings/",
        json={
            "flight_id": 1,
            "passenger_name": "Prateek Mall",
            "passenger_email": "prateek@example.com",
            "seats": 1,
            "travel_date": TOMORROW
        }
    )

    assert response.status_code == 200
    assert response.json()["travel_date"] == TOMORROW


def test_list_bookings_requires_key():
    assert client.get("/bookings/").status_code == 401
    assert client.get(
        "/bookings/", headers={"X-Admin-Key": "wrong"}
    ).status_code == 401


def test_list_bookings_with_key():
    client.post(
        "/bookings/",
        json={
            "flight_id": 3,
            "passenger_name": "Listed Passenger",
            "passenger_email": "listed@example.com",
            "seats": 2,
            "travel_date": TOMORROW
        }
    )

    response = client.get("/bookings/", headers={"X-Admin-Key": "test-admin-key"})

    assert response.status_code == 200
    data = response.json()
    assert data["count"] == len(data["bookings"])
    newest = data["bookings"][0]
    assert newest["passenger_name"] == "Listed Passenger"
    assert newest["flight"]["airline"] == "Vistara"
    assert newest["total_price"] == 4800 * 2
