from datetime import date, timedelta

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)
ADMIN = {"X-Admin-Key": "test-admin-key"}

# Each test that rents uses its own vehicle, as they share one database.
SWIFT, CITY, CRETA, INNOVA, ACTIVA = range(1, 6)


def day(offset):
    return (date.today() + timedelta(days=offset)).isoformat()


def rent(vehicle_id, start, end, **extra):
    return client.post("/vehicles/bookings/", json={
        "vehicle_id": vehicle_id,
        "customer_name": "Test Driver",
        "customer_email": "driver@example.com",
        "licence_number": "DL-14 20110012345",
        "is_adult": True,
        "pickup_date": day(start),
        "return_date": day(end),
        **extra
    })


def test_search_by_type_and_city():
    cars = client.get("/vehicles/?type=car&city=Mumbai").json()
    bikes = client.get("/vehicles/?type=bike&city=Mumbai").json()

    assert cars["count"] == 4
    assert bikes["count"] == 3
    assert {vehicle["type"] for vehicle in bikes["vehicles"]} == {"bike"}
    assert client.get("/vehicles/?type=boat").status_code == 422


def test_search_rejects_bad_dates():
    for params in (
        {"pickup_date": day(1)},
        {"pickup_date": day(3), "return_date": day(2)},
        {"pickup_date": day(-1), "return_date": day(2)},
        {"pickup_date": "9999-12-30", "return_date": "9999-12-31"},
    ):
        assert client.get("/vehicles/", params=params).status_code == 422, params


def test_pickup_and_return_days_are_both_charged():
    response = rent(SWIFT, 1, 3)

    assert response.status_code == 200
    assert response.json()["days"] == 3
    assert response.json()["total_price"] == 1500 * 3
    assert rent(SWIFT, 1, 1).json()["total_price"] == 1500


def test_fully_booked_vehicle_is_refused():
    assert rent(INNOVA, 1, 3).status_code == 200
    assert rent(INNOVA, 1, 3).status_code == 200
    # Still out on the return day, free the day after.
    assert rent(INNOVA, 3, 4).status_code == 409
    assert rent(INNOVA, 4, 5).status_code == 200

    found = client.get("/vehicles/", params={
        "type": "car", "city": "Delhi", "pickup_date": day(2), "return_date": day(2)
    }).json()["vehicles"]
    assert {v["id"]: v["units_left"] for v in found}[INNOVA] == 0


def test_licence_and_age_are_required():
    assert rent(CITY, 1, 2, licence_number="abc").status_code == 422
    assert rent(CITY, 1, 2, licence_number="NODIGITS").status_code == 422
    assert rent(CITY, 1, 2, is_adult=False).status_code == 422


def test_unknown_vehicle():
    assert rent(999, 1, 2).status_code == 404


def test_licence_is_only_shown_to_admin():
    response = rent(ACTIVA, 1, 2, customer_name="Listed Driver")
    assert "licence_number" not in response.json()

    assert client.get("/vehicles/bookings/").status_code == 401
    newest = client.get("/vehicles/bookings/", headers=ADMIN).json()["bookings"][0]
    assert newest["customer_name"] == "Listed Driver"
    assert newest["licence_number"] == "DL1420110012345"
    assert newest["vehicle"]["type"] == "bike"
