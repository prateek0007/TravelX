const API_URL = import.meta.env.VITE_API_BASE_URL;

// Today's date as YYYY-MM-DD in the user's own time zone (toISOString would use UTC).
export function getLocalToday() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export function addDays(isoDate, days) {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function daysBetween(start, end) {
  return Math.round((Date.parse(end) - Date.parse(start)) / 86_400_000);
}

export function formatDate(isoDate) {
  if (!isoDate) return "Not selected";
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

export function formatPrice(price) {
  return Number(price).toLocaleString("en-IN");
}

export function plural(count, word) {
  return `${count} ${word}${Number(count) === 1 ? "" : "s"}`;
}

// Calls the API and returns the JSON, or throws an Error with a readable message.
export async function apiRequest(path, options) {
  const response = await fetch(`${API_URL}${path}`, options);
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    // FastAPI sends a string for most errors and a list of field errors for 422s.
    const detail = Array.isArray(data?.detail)
      ? data.detail.map((item) => item.msg.replace(/^Value error, /, "")).join(". ")
      : data?.detail;
    throw new Error(detail || `Request failed. API status: ${response.status}`);
  }

  return data;
}

export function postJson(path, body) {
  return apiRequest(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
}
