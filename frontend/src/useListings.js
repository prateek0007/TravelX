import { useEffect, useState } from "react";
import { apiRequest, postJson } from "./utils.js";

// Search and booking state shared by the hotel and rental pages.
// `path` is the API path, `listKey` the name of the list in its response and
// `filters` any fixed search values, such as { type: "car" }.
export function useListings(path, listKey, filters) {
  const filterQuery = new URLSearchParams(filters).toString();

  const [cities, setCities] = useState([]);
  const [items, setItems] = useState([]);
  // The values that were searched for. Bookings use these, not the form, so
  // editing the form afterwards cannot change what is being booked.
  const [searched, setSearched] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [selected, setSelected] = useState(null);
  const [booking, setBooking] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [confirmation, setConfirmation] = useState(null);

  useEffect(() => {
    let ignore = false;
    apiRequest(`${path}?${filterQuery}`)
      .then((data) => {
        if (!ignore) {
          setCities([...new Set(data[listKey].map((item) => item.city))].sort());
        }
      })
      .catch(() => {
        if (!ignore) {
          setError("Unable to load cities. Please refresh the page to try again.");
        }
      });
    return () => {
      ignore = true;
    };
  }, [path, listKey, filterQuery]);

  async function fetchItems(query) {
    const params = new URLSearchParams({ ...filters, ...query });
    const data = await apiRequest(`${path}?${params}`);
    setItems(data[listKey]);
  }

  // `query` is sent to the API; `details` is only remembered for the booking.
  async function search(query, details = {}) {
    setLoading(true);
    setError("");
    select(null);
    setSearched({ ...query, ...details });

    try {
      await fetchItems(query);
    } catch (err) {
      setItems([]);
      setError(err.message || "Search failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function select(item) {
    setSelected(item);
    setBookingError("");
    setConfirmation(null);
  }

  async function book(body, query) {
    setBooking(true);
    setBookingError("");

    try {
      setConfirmation(await postJson(`${path}bookings/`, body));
    } catch (err) {
      setBookingError(err.message || "Booking failed. Please try again.");
    } finally {
      setBooking(false);
    }

    // Update how many are left. The booking result stands even if this fails.
    await fetchItems(query).catch(() => {});
  }

  return {
    cities, items, searched, loading, error, search,
    selected, select, booking, bookingError, confirmation, book
  };
}
