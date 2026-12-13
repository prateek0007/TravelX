import { useState } from "react";
import { HotelArt } from "./Art.jsx";
import Layout, { ServiceTabs } from "./Layout.jsx";
import {
  BookingPanel, CitySelect, Field, ListingCard, PersonFields, Results
} from "./ListingParts.jsx";
import { useListings } from "./useListings.js";
import {
  addDays, daysBetween, formatDate, formatPrice, getLocalToday, plural
} from "./utils.js";

function Hotels() {
  const listings = useListings("/hotels/", "hotels", {});
  const { searched, selected, confirmation } = listings;

  const [today] = useState(getLocalToday);
  const [city, setCity] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [rooms, setRooms] = useState("1");
  const [guests, setGuests] = useState("2");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  function changeCheckIn(value) {
    setCheckIn(value);
    if (checkOut && checkOut <= value) setCheckOut("");
  }

  function searchHotels(event) {
    event.preventDefault();
    listings.search(
      { city, check_in: checkIn, check_out: checkOut },
      { rooms: Number(rooms), guests: Number(guests) }
    );
  }

  function bookHotel() {
    const { rooms, guests, ...query } = searched;
    listings.book(
      {
        hotel_id: selected.id,
        guest_name: name.trim(),
        guest_email: email.trim(),
        check_in: query.check_in,
        check_out: query.check_out,
        rooms,
        guests
      },
      query
    );
  }

  // Why a hotel cannot be picked for this search, or "" if it can.
  function blockedReason(hotel) {
    if (hotel.rooms_left === 0) return "Sold out";
    if (hotel.rooms_left < searched.rooms) return "Not enough rooms";
    if (searched.guests > searched.rooms * hotel.guests_per_room) return "Add more rooms";
    return "";
  }

  const nights = searched ? daysBetween(searched.check_in, searched.check_out) : 0;

  return (
    <Layout page="hotels">
      <section className="search-section">
        <ServiceTabs page="hotels" />
        <div className="search-heading">
          <div>
            <span className="section-eyebrow">FIND YOUR STAY</span>
            <h2>Where would you like to stay?</h2>
          </div>
        </div>

        <form className="search-form hotel-form" onSubmit={searchHotels}>
          <Field label="CITY" caption="Where to?">
            <CitySelect cities={listings.cities} value={city} onChange={setCity} />
          </Field>
          <Field label="CHECK-IN" caption="First night">
            <input
              type="date"
              value={checkIn}
              min={today}
              onChange={(e) => changeCheckIn(e.target.value)}
              required
            />
          </Field>
          <Field label="CHECK-OUT" caption="Up to 30 nights">
            <input
              type="date"
              value={checkOut}
              min={addDays(checkIn || today, 1)}
              max={addDays(checkIn || today, 30)}
              onChange={(e) => setCheckOut(e.target.value)}
              required
            />
          </Field>
          <Field label="ROOMS" caption="Up to 5">
            <select value={rooms} onChange={(e) => setRooms(e.target.value)}>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>{plural(n, "Room")}</option>
              ))}
            </select>
          </Field>
          <Field label="GUESTS" caption="In total">
            <select value={guests} onChange={(e) => setGuests(e.target.value)}>
              {Array.from({ length: 15 }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>{plural(n, "Guest")}</option>
              ))}
            </select>
          </Field>
          <button className="search-button" type="submit" disabled={listings.loading}>
            {listings.loading ? "Searching..." : "Search hotels →"}
          </button>
        </form>
      </section>

      <section className="results-section">
        <Results
          listings={listings}
          icon="🏨"
          noun="hotel"
          title="Hotels for every budget"
          subtitle={searched && `${searched.city}, ${formatDate(searched.check_in)} to ${formatDate(searched.check_out)} (${plural(nights, "night")})`}
          welcome="A comfortable room makes the trip."
        >
          {listings.items.map((hotel) => (
            <ListingCard
              key={hotel.id}
              art={<HotelArt stars={hotel.stars} />}
              name={hotel.name}
              caption={`${"★".repeat(hotel.stars)} · ${hotel.area}, ${hotel.city}`}
              details={[
                `${hotel.guests_per_room} guests per room`,
                ...hotel.amenities.split(", ")
              ]}
              price={formatPrice(hotel.price_per_night)}
              priceUnit="per room, per night"
              left={{
                text: hotel.rooms_left ? `${plural(hotel.rooms_left, "room")} left` : "No rooms left",
                low: hotel.rooms_left <= 2
              }}
              // The hotel just booked may now be full; keep showing it as selected.
              blocked={selected?.id === hotel.id ? "" : blockedReason(hotel)}
              selected={selected?.id === hotel.id}
              onSelect={() => listings.select(hotel)}
            />
          ))}
        </Results>

        {selected && (
          <BookingPanel
            listings={listings}
            title="Review your stay"
            summary={[
              ["HOTEL", selected.name],
              ["CHECK-IN", formatDate(searched.check_in)],
              ["CHECK-OUT", formatDate(searched.check_out)],
              ["ROOMS", `${plural(searched.rooms, "room")}, ${plural(searched.guests, "guest")}`],
              ["TOTAL", `₹${formatPrice(selected.price_per_night * nights * searched.rooms)}`]
            ]}
            confirmed={confirmation && (
              `${plural(confirmation.rooms, "room")} booked at ${selected.name} for ` +
              `${confirmation.guest_name} (${confirmation.guest_email}), ` +
              `${plural(confirmation.nights, "night")} from ${formatDate(confirmation.check_in)}. ` +
              `Total ₹${formatPrice(confirmation.total_price)}.`
            )}
            kind="stay"
            art={<HotelArt stars={selected.stars} />}
            onSubmit={bookHotel}
          >
            <PersonFields
              nameLabel="GUEST NAME"
              name={name}
              setName={setName}
              email={email}
              setEmail={setEmail}
            />
          </BookingPanel>
        )}
      </section>
    </Layout>
  );
}

export default Hotels;
