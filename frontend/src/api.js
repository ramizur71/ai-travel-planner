// Every backend call lives here. Components never talk to fetch() directly.
const BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`Request failed (${res.status}): ${detail}`);
  }
  return res;
}

export const api = {
  generateItinerary: (trip) =>
    request("/api/itinerary", { method: "POST", body: JSON.stringify(trip) }).then((r) => r.json()),

  saveTrip: (itinerary) =>
    request("/api/trips", { method: "POST", body: JSON.stringify(itinerary) }).then((r) => r.json()),

  exportMarkdown: (tripId) => request(`/api/trips/${tripId}/export`).then((r) => r.text()),
};
