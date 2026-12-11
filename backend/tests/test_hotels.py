from datetime import date, timedelta

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)
ADMIN = {"X-Admin-Key": "test-admin-key"}

# Each test that books rooms uses its own hotel, as they share one database.
LOTUS, AMBER, RAJPATH, HARBOUR, SEABREEZE, MARINE = range(1, 7)


def day(offset):
    return (date.today() + timedelta(days=offset)).isoformat()


def book(hotel_id, start, end, rooms=1, guests=1, **extra):
    return client.post("/hotels/bookings/", json={
        "hotel_id": hotel_id,
        "guest_name": "Test Guest",
        "guest_email": "guest@example.com",
        "check_in": day(start),
        "check_out": day(end),
        "rooms": rooms,
        "guests": guests,
        **extra
    })


def rooms_left(hotel_id, start, end):
    response = client.get(
        "/hotels/", params={"check_in": day(start), "check_out": day(end)}
    )
    assert response.status_code == 200
    return {h["id"]: h["rooms_left"] for h in response.json()["hotels"]}[hotel_id]


def test_search_by_city():
    data = client.get("/hotels/?city=delhi").json()

    assert data["count"] == 3
    assert {hotel["city"] for hotel in data["hotels"]} == {"Delhi"}
    assert data["hotels"][0]["rooms_left"] is None


def test_search_rejects_bad_dates():
    for params in (
        {"check_in": day(1)},
        {"check_in": day(2), "check_out": day(2)},
        {"check_in": day(3), "check_out": day(2)},
        {"check_in": day(-1), "check_out": day(2)},
        {"check_in": day(1), "check_out": day(40)},
        {"check_in": "9999-12-30", "check_out": "9999-12-31"},
    ):
        assert client.get("/hotels/", params=params).status_code == 422, params


def test_booking_total_and_rooms_left():
    response = book(LOTUS, 1, 4, rooms=2, guests=4)

    assert response.status_code == 200
    assert response.json()["nights"] == 3
    assert response.json()["total_price"] == 2400 * 3 * 2
    assert rooms_left(LOTUS, 1, 4) == 6


def test_full_hotel_is_refused():
    assert book(MARINE, 1, 3, rooms=3).status_code == 200
    assert rooms_left(MARINE, 2, 5) == 0
    assert book(MARINE, 2, 5).status_code == 409


def test_room_is_free_on_checkout_day():
    assert book(RAJPATH, 1, 3, rooms=4).status_code == 200
    assert book(RAJPATH, 3, 5, rooms=4).status_code == 200


def test_back_to_back_bookings_share_rooms():
    # 3 rooms on the first two nights, then 3 on the next two: never over 3.
    assert book(SEABREEZE, 1, 3, rooms=3).status_code == 200
    assert book(SEABREEZE, 3, 5, rooms=3).status_code == 200
    assert rooms_left(SEABREEZE, 1, 5) == 2


def test_too_many_guests_for_rooms():
    assert book(HARBOUR, 1, 2, rooms=1, guests=3).status_code == 422


def test_unknown_hotel():
    assert book(999, 1, 2).status_code == 404


def test_invalid_booking_dates():
    assert book(HARBOUR, 2, 2).status_code == 422
    assert book(HARBOUR, -1, 2).status_code == 422


def test_admin_list():
    book(AMBER, 10, 11, guest_name="Listed Guest")

    assert client.get("/hotels/bookings/").status_code == 401
    newest = client.get("/hotels/bookings/", headers=ADMIN).json()["bookings"][0]
    assert newest["guest_name"] == "Listed Guest"
    assert newest["hotel"]["name"] == "The Amber Residency"
