
import { useState } from "react";
import "./App.css";

const API_URL = import.meta.env.VITE_API_BASE_URL;

// Today's date as YYYY-MM-DD in the user's own time zone (toISOString would use UTC).
function getLocalToday() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function formatDate(isoDate) {
  if (!isoDate) return "Not selected";
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function App() {
  const [origin, setOrigin] = useState("Delhi");
  const [destination, setDestination] = useState("Bangalore");
  const [today] = useState(getLocalToday);
  const [departureDate, setDepartureDate] = useState("");
  const [passengers, setPassengers] = useState("1");

  const [flights, setFlights] = useState([]);
  const [selectedFlight, setSelectedFlight] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  const [passengerName, setPassengerName] = useState("");
  const [passengerEmail, setPassengerEmail] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [confirmation, setConfirmation] = useState(null);

  async function searchFlights(event) {
    event.preventDefault();

    if (origin.trim().toLowerCase() === destination.trim().toLowerCase()) {
      setError("Origin and destination cannot be the same.");
      return;
    }

    setLoading(true);
    setError("");
    selectFlight(null);
    setHasSearched(true);

    try {
      const params = new URLSearchParams({
        origin: origin.trim(),
        destination: destination.trim()
      });

      const response = await fetch(
        `${API_URL}/flights/?${params.toString()}`
      );

      if (!response.ok) {
        throw new Error(`Unable to fetch flights. API status: ${response.status}`);
      }

      const data = await response.json();
      setFlights(Array.isArray(data.flights) ? data.flights : []);
    } catch (err) {
      setFlights([]);
      setError(err.message || "Unable to fetch flights. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function selectFlight(flight) {
    setSelectedFlight(flight);
    setBookingError("");
    setConfirmation(null);
  }

  async function createBooking(event) {
    event.preventDefault();

    setBookingLoading(true);
    setBookingError("");

    try {
      const response = await fetch(`${API_URL}/bookings/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          flight_id: selectedFlight.id,
          passenger_name: passengerName.trim(),
          passenger_email: passengerEmail.trim(),
          seats: Number(passengers),
          travel_date: departureDate
        })
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        // FastAPI sends a string for 404s and a list of field errors for 422s.
        const detail = Array.isArray(data?.detail)
          ? data.detail.map((item) => item.msg).join(". ")
          : data?.detail;
        throw new Error(detail || `Booking failed. API status: ${response.status}`);
      }

      setConfirmation(data);
    } catch (err) {
      setBookingError(err.message || "Booking failed. Please try again.");
    } finally {
      setBookingLoading(false);
    }
  }

  function swapLocations() {
    setOrigin(destination);
    setDestination(origin);
  }

  function formatPrice(price) {
    return Number(price).toLocaleString("en-IN");
  }

  return (
    <div className="app-shell">
      <header className="navbar">
        <a className="brand" href="#home">
          <span className="brand-icon">✈</span>
          <span>travel<span className="brand-highlight">X</span></span>
        </a>

        <nav className="nav-links">
          <a className="active" href="#home">Flights</a>
          <a href="#why-travelx">Why TravelX</a>
          <a href="#admin">Admin</a>
        </nav>

        <div className="nav-right">
          <span className="nav-support">Need help?</span>
          <button className="login-button" type="button">
            Sign in
          </button>
        </div>
      </header>

      <main id="home">
        <section className="hero">
          <div className="hero-overlay"></div>

          <div className="hero-content">
            <div className="hero-tag">
              <span className="tag-dot"></span>
              YOUR JOURNEY STARTS HERE
            </div>

            <h1>
              The world is waiting.
              <br />
              <span>Let's get you there.</span>
            </h1>

            <p>
              Discover flights, explore destinations and make every journey
              memorable.
            </p>
          </div>
        </section>

        <section className="search-section">
          <div className="search-heading">
            <div>
              <span className="section-eyebrow">PLAN YOUR JOURNEY</span>
              <h2>Where would you like to go?</h2>
            </div>
            <span className="trip-type">✈ &nbsp; One way</span>
          </div>

          <form className="search-form" onSubmit={searchFlights}>
            <div className="location-group">
              <label className="field-box">
                <span className="field-label">FROM</span>
                <span className="field-icon">⌖</span>
                <input
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  placeholder="Departure city"
                  required
                />
                <span className="field-caption">Departure city</span>
              </label>

              <button
                className="swap-button"
                type="button"
                onClick={swapLocations}
                aria-label="Swap origin and destination"
                title="Swap locations"
              >
                ⇄
              </button>

              <label className="field-box">
                <span className="field-label">TO</span>
                <span className="field-icon destination-icon">⌖</span>
                <input
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="Destination city"
                  required
                />
                <span className="field-caption">Where to?</span>
              </label>
            </div>

            <label className="field-box date-field">
              <span className="field-label">DEPARTURE</span>
              <span className="field-icon">▦</span>
              <input
                type="date"
                value={departureDate}
                min={today}
                required
                onChange={(e) => setDepartureDate(e.target.value)}
              />
              <span className="field-caption">Travel date</span>
            </label>

            <label className="field-box passenger-field">
              <span className="field-label">TRAVELLERS</span>
              <span className="field-icon">♙</span>
              <select
                value={passengers}
                onChange={(e) => setPassengers(e.target.value)}
              >
                <option value="1">1 Traveller</option>
                <option value="2">2 Travellers</option>
                <option value="3">3 Travellers</option>
                <option value="4">4 Travellers</option>
                <option value="5">5 Travellers</option>
                <option value="6">6 Travellers</option>
              </select>
              <span className="field-caption">Economy class</span>
            </label>

            <button
              className="search-button"
              type="submit"
              disabled={loading}
            >
              {loading ? "Searching..." : "Search flights"}
              {!loading && <span> →</span>}
            </button>
          </form>
        </section>

        <section className="results-section">
          <div className="results-heading">
            <div>
              <span className="section-eyebrow">EXPLORE FLIGHTS</span>
              <h2>
                {hasSearched ? "Available flights" : "Popular routes"}
              </h2>
              <p>
                {hasSearched
                  ? `${origin} to ${destination}`
                  : "Your next adventure is just a search away."}
              </p>
            </div>

            {hasSearched && (
              <span className="result-count">
                {flights.length} {flights.length === 1 ? "flight" : "flights"} found
              </span>
            )}
          </div>

          {error && (
            <div className="error-message" role="alert">
              <span>!</span>
              {error}
            </div>
          )}

          {loading && (
            <div className="loading-card">
              <div className="loader"></div>
              <h3>Finding your flights...</h3>
              <p>We're checking available options for your journey.</p>
            </div>
          )}

          {!loading && hasSearched && flights.length > 0 && (
            <div className="flight-list">
              {flights.map((flight) => (
                <article className="flight-card" key={flight.id}>
                  <div className="airline-info">
                    <div className="airline-logo">
                      {String(flight.airline || "T").charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3>{flight.airline}</h3>
                      <span>Flight ID: {flight.id}</span>
                    </div>
                  </div>

                  <div className="flight-route">
                    <div className="route-point">
                      <strong>{flight.origin}</strong>
                      <span>Departure</span>
                    </div>

                    <div className="route-line">
                      <span>✈</span>
                      <div></div>
                      <small>Direct route</small>
                    </div>

                    <div className="route-point route-end">
                      <strong>{flight.destination}</strong>
                      <span>Arrival</span>
                    </div>
                  </div>

                  <div className="flight-price">
                    <span>Starting from</span>
                    <strong>₹{formatPrice(flight.price)}</strong>
                    <small>per passenger</small>
                  </div>

                  <button
                    className="select-button"
                    type="button"
                    onClick={() => selectFlight(flight)}
                  >
                    {selectedFlight?.id === flight.id ? "Selected ✓" : "Select flight"}
                  </button>
                </article>
              ))}
            </div>
          )}

          {!loading && hasSearched && flights.length === 0 && !error && (
            <div className="empty-state">
              <div className="empty-icon">✈</div>
              <h3>No flights found</h3>
              <p>
                We couldn't find flights for this route. Try another
                destination.
              </p>
            </div>
          )}

          {!hasSearched && (
            <div className="welcome-card">
              <div className="welcome-icon">✈</div>
              <div>
                <h3>Your next destination is closer than you think.</h3>
                <p>Enter your departure and destination above to explore flights.</p>
              </div>
            </div>
          )}

          {selectedFlight && (
            <section className="booking-panel">
              <div className="booking-panel-heading">
                <div>
                  <span className="section-eyebrow">YOUR SELECTION</span>
                  <h2>Review your flight</h2>
                </div>
                <button
                  type="button"
                  className="close-button"
                  onClick={() => selectFlight(null)}
                  aria-label="Close selection"
                >
                  ×
                </button>
              </div>

              <div className="booking-summary">
                <div>
                  <span className="summary-label">AIRLINE</span>
                  <strong>{selectedFlight.airline}</strong>
                </div>
                <div>
                  <span className="summary-label">ROUTE</span>
                  <strong>
                    {selectedFlight.origin} → {selectedFlight.destination}
                  </strong>
                </div>
                <div>
                  <span className="summary-label">TRAVEL DATE</span>
                  <strong>{formatDate(departureDate)}</strong>
                </div>
                <div>
                  <span className="summary-label">TRAVELLERS</span>
                  <strong>{passengers}</strong>
                </div>
                <div>
                  <span className="summary-label">BASE FARE</span>
                  <strong>
                    ₹{formatPrice(Number(selectedFlight.price) * Number(passengers))}
                  </strong>
                </div>
              </div>

              {confirmation ? (
                <div className="booking-confirmation" role="status">
                  <span className="confirmation-icon">✓</span>
                  <div>
                    <h3>Booking confirmed</h3>
                    <p>
                      {confirmation.seats} seat(s) booked for{" "}
                      {confirmation.passenger_name} ({confirmation.passenger_email})
                      {" "}on {formatDate(confirmation.travel_date)}.
                    </p>
                    <span className="booking-id">
                      Booking ID: {confirmation.booking_id}
                    </span>
                  </div>
                </div>
              ) : (
                <form className="booking-form" onSubmit={createBooking}>
                  <label className="booking-field">
                    <span className="summary-label">PASSENGER NAME</span>
                    <input
                      type="text"
                      value={passengerName}
                      onChange={(e) => setPassengerName(e.target.value)}
                      placeholder="Full name"
                      minLength={2}
                      maxLength={100}
                      autoComplete="name"
                      required
                    />
                  </label>

                  <label className="booking-field">
                    <span className="summary-label">EMAIL</span>
                    <input
                      type="email"
                      value={passengerEmail}
                      onChange={(e) => setPassengerEmail(e.target.value)}
                      placeholder="you@example.com"
                      autoComplete="email"
                      required
                    />
                  </label>

                  <button
                    className="search-button confirm-button"
                    type="submit"
                    disabled={bookingLoading}
                  >
                    {bookingLoading ? "Booking..." : "Confirm booking"}
                  </button>

                  {bookingError && (
                    <div className="error-message booking-error" role="alert">
                      <span>!</span>
                      {bookingError}
                    </div>
                  )}
                </form>
              )}
            </section>
          )}
        </section>

        <section className="benefits-section" id="why-travelx">
          <div className="benefit">
            <span>✦</span>
            <div>
              <h3>Easy booking</h3>
              <p>A simple way to discover your next flight.</p>
            </div>
          </div>
          <div className="benefit">
            <span>⌖</span>
            <div>
              <h3>Explore destinations</h3>
              <p>Find routes that take you somewhere new.</p>
            </div>
          </div>
          <div className="benefit">
            <span>✓</span>
            <div>
              <h3>Travel with confidence</h3>
              <p>A clear and convenient booking experience.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <a className="brand footer-brand" href="#home">
          <span className="brand-icon">✈</span>
          <span>travel<span className="brand-highlight">X</span></span>
        </a>
        <p>Making every journey a little more memorable.</p>
        <span>© {today.slice(0, 4)} TravelX. All rights reserved.</span>
      </footer>
    </div>
  );
}

export default App;
