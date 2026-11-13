
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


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
            "seats": 2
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
            "seats": 10
        }
    )

    assert response.status_code == 422
