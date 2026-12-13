import { useState } from "react";
import { VehicleArt } from "./Art.jsx";
import Layout, { ServiceTabs } from "./Layout.jsx";
import {
  BookingPanel, CitySelect, Field, ListingCard, PersonFields, Results
} from "./ListingParts.jsx";
import { useListings } from "./useListings.js";
import {
  addDays, daysBetween, formatDate, formatPrice, getLocalToday, plural
} from "./utils.js";

const TYPES = {
  car: { page: "cars", icon: "🚗", welcome: "Take the wheel and go at your own pace." },
  bike: { page: "bikes", icon: "🏍️", welcome: "Two wheels, open roads and no traffic worries." }
};

// Car and bike rental. `type` is "car" or "bike".
function Rentals({ type }) {
  const { page, icon, welcome } = TYPES[type];
  const listings = useListings("/vehicles/", "vehicles", { type });
  const { searched, selected, confirmation } = listings;

  const [today] = useState(getLocalToday);
  const [city, setCity] = useState("");
  const [pickupDate, setPickupDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [licence, setLicence] = useState("");
  const [isAdult, setIsAdult] = useState(false);

  function changePickupDate(value) {
    setPickupDate(value);
    if (returnDate && returnDate < value) setReturnDate("");
  }

  function searchVehicles(event) {
    event.preventDefault();
    listings.search({ city, pickup_date: pickupDate, return_date: returnDate });
  }

  function bookVehicle() {
    listings.book(
      {
        vehicle_id: selected.id,
        customer_name: name.trim(),
        customer_email: email.trim(),
        licence_number: licence.trim(),
        is_adult: isAdult,
        pickup_date: searched.pickup_date,
        return_date: searched.return_date
      },
      searched
    );
  }

  // The pickup and return days are both charged, so a same-day rental is 1 day.
  const days = searched ? daysBetween(searched.pickup_date, searched.return_date) + 1 : 0;

  return (
    <Layout page={page}>
      <section className="search-section">
        <ServiceTabs page={page} />
        <div className="search-heading">
          <div>
            <span className="section-eyebrow">RENT A {type.toUpperCase()}</span>
            <h2>Where do you need a {type}?</h2>
          </div>
          <span className="trip-type">{icon} &nbsp; Self-drive</span>
        </div>

        <form className="search-form rental-form" onSubmit={searchVehicles}>
          <Field label="CITY" caption="Pick up and return here">
            <CitySelect cities={listings.cities} value={city} onChange={setCity} />
          </Field>
          <Field label="PICKUP" caption="First day">
            <input
              type="date"
              value={pickupDate}
              min={today}
              onChange={(e) => changePickupDate(e.target.value)}
              required
            />
          </Field>
          <Field label="RETURN" caption="Last day, also charged">
            <input
              type="date"
              value={returnDate}
              min={pickupDate || today}
              max={addDays(pickupDate || today, 30)}
              onChange={(e) => setReturnDate(e.target.value)}
              required
            />
          </Field>
          <button className="search-button" type="submit" disabled={listings.loading}>
            {listings.loading ? "Searching..." : `Search ${type}s →`}
          </button>
        </form>
      </section>

      <section className="results-section">
        <Results
          listings={listings}
          icon={icon}
          noun={type}
          title={`Popular ${type}s to rent`}
          subtitle={searched && `${searched.city}, ${formatDate(searched.pickup_date)} to ${formatDate(searched.return_date)} (${plural(days, "day")})`}
          welcome={welcome}
        >
          {listings.items.map((vehicle) => (
            <ListingCard
              key={vehicle.id}
              art={<VehicleArt vehicle={vehicle} />}
              name={vehicle.name}
              caption={`${vehicle.category} · ${vehicle.city}`}
              details={[plural(vehicle.seats, "seat"), vehicle.transmission, vehicle.fuel]}
              price={formatPrice(vehicle.price_per_day)}
              priceUnit="per day"
              left={{
                text: vehicle.units_left ? `${vehicle.units_left} left` : "None left",
                low: vehicle.units_left <= 1
              }}
              // The one just booked may now be gone; keep showing it as selected.
              blocked={
                vehicle.units_left === 0 && selected?.id !== vehicle.id ? "Sold out" : ""
              }
              selected={selected?.id === vehicle.id}
              onSelect={() => listings.select(vehicle)}
            />
          ))}
        </Results>

        {selected && (
          <BookingPanel
            listings={listings}
            title={`Review your ${type} rental`}
            summary={[
              [type.toUpperCase(), selected.name],
              ["CITY", selected.city],
              ["PICKUP", formatDate(searched.pickup_date)],
              ["RETURN", formatDate(searched.return_date)],
              ["TOTAL", `₹${formatPrice(selected.price_per_day * days)} for ${plural(days, "day")}`]
            ]}
            confirmed={confirmation && (
              `${selected.name} booked for ${confirmation.customer_name} ` +
              `(${confirmation.customer_email}), ${formatDate(confirmation.pickup_date)} to ` +
              `${formatDate(confirmation.return_date)}. ` +
              `Total ₹${formatPrice(confirmation.total_price)}. ` +
              "Please bring your driving licence to the pickup."
            )}
            kind="drive"
            art={<VehicleArt vehicle={selected} />}
            formClass="driver-form"
            onSubmit={bookVehicle}
          >
            <PersonFields
              nameLabel="DRIVER NAME"
              name={name}
              setName={setName}
              email={email}
              setEmail={setEmail}
            />
            <label className="booking-field">
              <span className="summary-label">DRIVING LICENCE NUMBER</span>
              <input
                type="text"
                value={licence}
                onChange={(e) => setLicence(e.target.value)}
                placeholder="DL-14 20110012345"
                minLength={6}
                maxLength={30}
                autoComplete="off"
                required
              />
            </label>
            <label className="adult-check">
              <input
                type="checkbox"
                checked={isAdult}
                onChange={(e) => setIsAdult(e.target.checked)}
                required
              />
              I am 18 or over and have a valid licence for this {type}.
            </label>
          </BookingPanel>
        )}
      </section>
    </Layout>
  );
}

export default Rentals;
