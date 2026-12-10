import { useState } from "react";
import "./AdminBookings.css";

const API_URL = import.meta.env.VITE_API_BASE_URL;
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

function AdminBookings() {
  // Kept for this browser tab only; it is cleared when the tab is closed.
  const [adminKey, setAdminKey] = useState(
    () => sessionStorage.getItem(KEY_STORAGE) || ""
  );
  const [bookings, setBookings] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadBookings(key) {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/bookings/`, {
        headers: { "X-Admin-Key": key }
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.detail || `Could not load bookings. API status: ${response.status}`);
      }

      sessionStorage.setItem(KEY_STORAGE, key);
      setBookings(data.bookings);
    } catch (err) {
      setBookings(null);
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
    setBookings(null);
    setError("");
  }

  const totalSeats = bookings?.reduce((sum, booking) => sum + booking.seats, 0) ?? 0;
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
            <div className="admin-stats">
              <div>
                <span className="summary-label">BOOKINGS</span>
                <strong>{bookings.length}</strong>
              </div>
              <div>
                <span className="summary-label">SEATS BOOKED</span>
                <strong>{totalSeats}</strong>
              </div>
              <div>
                <span className="summary-label">TOTAL FARE</span>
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
                      <th>Passenger</th>
                      <th>Flight</th>
                      <th>Travel date</th>
                      <th>Seats</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Booked at</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((booking) => (
                      <tr key={booking.booking_id}>
                        <td>
                          <strong>{booking.passenger_name}</strong>
                          <span>{booking.passenger_email}</span>
                        </td>
                        <td>
                          <strong>{booking.flight.airline}</strong>
                          <span>
                            {booking.flight.origin} → {booking.flight.destination}
                          </span>
                        </td>
                        <td>{formatDate(booking.travel_date)}</td>
                        <td>{booking.seats}</td>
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
