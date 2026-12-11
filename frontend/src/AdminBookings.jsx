import { useState } from "react";
import "./AdminBookings.css";
import { apiRequest } from "./utils.js";

const KEY_STORAGE = "travelx-admin-key";

function formatDate(isoDate) {
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function formatDateTime(isoDateTime) {
  return new Date(isoDateTime).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit"
  });
}

// What each tab loads and shows. `cells` returns one [main text, small text] pair
// per column, and `units` is what the second number above the table counts.
const TABS = {
  flights: {
    label: "Flights",
    path: "/bookings/",
    unitsLabel: "SEATS BOOKED",
    units: (b) => b.seats,
    columns: ["Passenger", "Flight", "Travel date", "Seats"],
    cells: (b) => [
      [b.passenger_name, b.passenger_email],
      [b.flight.airline, `${b.flight.origin} → ${b.flight.destination}`],
      [formatDate(b.travel_date)],
      [b.seats]
    ]
  },
  hotels: {
    label: "Hotels",
    path: "/hotels/bookings/",
    unitsLabel: "ROOMS BOOKED",
    units: (b) => b.rooms,
    columns: ["Guest", "Hotel", "Check-in", "Check-out", "Rooms"],
    cells: (b) => [
      [b.guest_name, b.guest_email],
      [b.hotel.name, b.hotel.city],
      [formatDate(b.check_in)],
      [formatDate(b.check_out)],
      [b.rooms, `${b.guests} guest(s)`]
    ]
  },
  vehicles: {
    label: "Cars & bikes",
    path: "/vehicles/bookings/",
    unitsLabel: "VEHICLES BOOKED",
    units: () => 1,
    columns: ["Driver", "Vehicle", "Licence", "Pickup", "Return"],
    cells: (b) => [
      [b.customer_name, b.customer_email],
      [b.vehicle.name, `${b.vehicle.type === "car" ? "Car" : "Bike"}, ${b.vehicle.city}`],
      [b.licence_number],
      [formatDate(b.pickup_date)],
      [formatDate(b.return_date)]
    ]
  }
};

function AdminBookings() {
  // Kept for this browser tab only; it is cleared when the tab is closed.
  const [adminKey, setAdminKey] = useState(
    () => sessionStorage.getItem(KEY_STORAGE) || ""
  );
  const [tab, setTab] = useState("flights");
  // The bookings for every tab, by tab name.
  const [allBookings, setAllBookings] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadBookings(key) {
    setLoading(true);
    setError("");

    try {
      const entries = await Promise.all(
        Object.entries(TABS).map(async ([name, { path }]) => {
          const data = await apiRequest(path, { headers: { "X-Admin-Key": key } });
          return [name, data.bookings];
        })
      );

      sessionStorage.setItem(KEY_STORAGE, key);
      setAllBookings(Object.fromEntries(entries));
    } catch (err) {
      setAllBookings(null);
      if (err.message === "Invalid admin key") {
        sessionStorage.removeItem(KEY_STORAGE);
      }
      setError(err.message || "Could not load bookings.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    loadBookings(adminKey.trim());
  }

  function signOut() {
    sessionStorage.removeItem(KEY_STORAGE);
    setAdminKey("");
    setAllBookings(null);
    setError("");
  }

  const current = TABS[tab];
  const bookings = allBookings?.[tab];
  const totalUnits = bookings?.reduce((sum, booking) => sum + current.units(booking), 0) ?? 0;
  const totalRevenue = bookings?.reduce((sum, booking) => sum + booking.total_price, 0) ?? 0;

  return (
    <div className="admin-shell">
      <header className="admin-header">
        <a className="brand" href="#home">
          <span className="brand-icon">✈</span>
          <span>travel<span className="brand-highlight">X</span></span>
        </a>
        <span className="admin-badge">Admin</span>
        <a className="admin-back" href="#home">← Back to flights</a>
      </header>

      <main className="admin-main">
        <div className="admin-title">
          <div>
            <span className="section-eyebrow">ADMIN</span>
            <h1>Bookings</h1>
          </div>

          {bookings && (
            <div className="admin-actions">
              <button
                type="button"
                className="admin-button secondary"
                onClick={() => loadBookings(adminKey.trim())}
                disabled={loading}
              >
                {loading ? "Refreshing..." : "Refresh"}
              </button>
              <button type="button" className="admin-button secondary" onClick={signOut}>
                Sign out
              </button>
            </div>
          )}
        </div>

        {!bookings && (
          <form className="admin-login" onSubmit={handleSubmit}>
            <label>
              <span className="summary-label">ADMIN KEY</span>
              <input
                type="password"
                value={adminKey}
                onChange={(e) => setAdminKey(e.target.value)}
                placeholder="Enter the ADMIN_API_KEY from backend/.env"
                autoComplete="current-password"
                required
              />
            </label>
            <button className="admin-button" type="submit" disabled={loading}>
              {loading ? "Checking..." : "View bookings"}
            </button>
          </form>
        )}

        {error && (
          <div className="error-message" role="alert">
            <span>!</span>
            {error}
          </div>
        )}

        {bookings && (
          <>
            <div className="admin-tabs">
              {Object.entries(TABS).map(([name, { label }]) => (
                <button
                  key={name}
                  type="button"
                  className={name === tab ? "active" : ""}
                  aria-pressed={name === tab}
                  onClick={() => setTab(name)}
                >
                  {label} ({allBookings[name].length})
                </button>
              ))}
            </div>

            <div className="admin-stats">
              <div>
                <span className="summary-label">BOOKINGS</span>
                <strong>{bookings.length}</strong>
              </div>
              <div>
                <span className="summary-label">{current.unitsLabel}</span>
                <strong>{totalUnits}</strong>
              </div>
              <div>
                <span className="summary-label">TOTAL VALUE</span>
                <strong>₹{totalRevenue.toLocaleString("en-IN")}</strong>
              </div>
            </div>

            {bookings.length === 0 ? (
              <div className="admin-empty">No bookings yet.</div>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      {current.columns.map((column) => <th key={column}>{column}</th>)}
                      <th>Total</th>
                      <th>Status</th>
                      <th>Booked at</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((booking) => (
                      <tr key={booking.booking_id}>
                        {current.cells(booking).map(([main, small], index) => (
                          <td key={current.columns[index]}>
                            {small ? <strong>{main}</strong> : main}
                            {small && <span>{small}</span>}
                          </td>
                        ))}
                        <td>₹{booking.total_price.toLocaleString("en-IN")}</td>
                        <td>
                          <span className="status-pill">{booking.status}</span>
                        </td>
                        <td>{formatDateTime(booking.created_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default AdminBookings;
