import "./Listings.css";
import { SendOff } from "./Scene.jsx";

// Pieces shared by the hotel and rental pages.

export function Field({ label, caption, children }) {
  return (
    <label className="field-box">
      <span className="field-label">{label}</span>
      {children}
      <span className="field-caption">{caption}</span>
    </label>
  );
}

export function CitySelect({ cities, value, onChange }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} required>
      <option value="">Select a city</option>
      {cities.map((city) => (
        <option key={city} value={city}>{city}</option>
      ))}
    </select>
  );
}

// The results heading plus whichever of error, loading, empty, welcome or the
// result cards (children) applies.
export function Results({ listings, icon, noun, title, subtitle, welcome, children }) {
  const { items, searched, loading, error } = listings;

  return (
    <>
      <div className="results-heading">
        <div>
          <span className="section-eyebrow">EXPLORE {noun.toUpperCase()}S</span>
          <h2>{searched ? `Available ${noun}s` : title}</h2>
          <p>{searched ? subtitle : "Choose a city and dates to see what is free."}</p>
        </div>

        {searched && !loading && !error && (
          <span className="result-count">
            {items.length} {noun}{items.length === 1 ? "" : "s"} found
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
          <h3>Finding {noun}s...</h3>
          <p>We're checking what is free for your dates.</p>
        </div>
      )}

      {!loading && searched && items.length > 0 && (
        <div className="flight-list">{children}</div>
      )}

      {!loading && searched && items.length === 0 && !error && (
        <div className="empty-state">
          <div className="empty-icon">{icon}</div>
          <h3>No {noun}s found</h3>
          <p>We don't have any {noun}s in this city yet. Try another one.</p>
        </div>
      )}

      {!searched && (
        <div className="welcome-card">
          <div className="welcome-icon">{icon}</div>
          <div>
            <h3>{welcome}</h3>
            <p>Enter your city and dates above to get started.</p>
          </div>
        </div>
      )}
    </>
  );
}

export function ListingCard({
  art, name, caption, details, price, priceUnit, left, blocked, selected, onSelect
}) {
  return (
    <article className="flight-card">
      <div className="airline-info">
        <div className="airline-logo art-tile">{art}</div>
        <div>
          <h3>{name}</h3>
          <span>{caption}</span>
        </div>
      </div>

      <div className="listing-details">
        <div className="listing-tags">
          {details.map((detail) => <span key={detail}>{detail}</span>)}
        </div>
        <small className={left.low ? "listing-left low" : "listing-left"}>
          {left.text}
        </small>
      </div>

      <div className="flight-price">
        <strong>₹{price}</strong>
        <small>{priceUnit}</small>
      </div>

      <button
        className="select-button"
        type="button"
        disabled={Boolean(blocked)}
        onClick={onSelect}
      >
        {blocked || (selected ? "Selected ✓" : "Select")}
      </button>
    </article>
  );
}

// `summary` is a list of [label, value]. `confirmed` replaces the form once booked,
// with `art` animated above it (see SendOff for `kind`).
export function BookingPanel({
  listings, title, summary, confirmed, kind, art, formClass = "", onSubmit, children
}) {
  return (
    <section className="booking-panel">
      <div className="booking-panel-heading">
        <div>
          <span className="section-eyebrow">YOUR SELECTION</span>
          <h2>{title}</h2>
        </div>
        <button
          type="button"
          className="close-button"
          onClick={() => listings.select(null)}
          aria-label="Close selection"
        >
          ×
        </button>
      </div>

      <div className="booking-summary">
        {summary.map(([label, value]) => (
          <div key={label}>
            <span className="summary-label">{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>

      {listings.confirmation && <SendOff kind={kind}>{art}</SendOff>}

      {listings.confirmation ? (
        <div className="booking-confirmation" role="status">
          <span className="confirmation-icon">✓</span>
          <div>
            <h3>Booking confirmed</h3>
            <p>{confirmed}</p>
            <span className="booking-id">
              Booking ID: {listings.confirmation.booking_id}
            </span>
          </div>
        </div>
      ) : (
        <form
          className={`booking-form ${formClass}`}
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit();
          }}
        >
          {children}

          <button
            className="search-button confirm-button"
            type="submit"
            disabled={listings.booking}
          >
            {listings.booking ? "Booking..." : "Confirm booking"}
          </button>

          {listings.bookingError && (
            <div className="error-message booking-error" role="alert">
              <span>!</span>
              {listings.bookingError}
            </div>
          )}
        </form>
      )}
    </section>
  );
}

export function PersonFields({ nameLabel, name, setName, email, setEmail }) {
  return (
    <>
      <label className="booking-field">
        <span className="summary-label">{nameLabel}</span>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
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
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
          required
        />
      </label>
    </>
  );
}
