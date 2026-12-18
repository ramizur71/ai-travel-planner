import { NavRow, Photo, rupees } from "./shared.jsx";

export default function Summary({ trip, onBack, onNext, saving }) {
  const r = trip.request;

  return (
    <div className="panel">
      <h2 style={{ margin: "0 0 4px", fontSize: 21 }}>Trip summary</h2>
      <p style={{ color: "var(--muted)", fontSize: 14, margin: "0 0 22px" }}>
        Here's your personalised trip plan
      </p>

      <div className="summary-card">
        <Photo seed={3} icon="🌆" className="summary-photo" />
        <div>
          <div style={{ fontWeight: 700, fontSize: 17 }}>{r.destination}</div>
          <div className="summary-stats">
            <span>🕐 {r.days} days</span>
            <span>💰 {rupees(trip.budget.total)} total</span>
            <span>👥 {r.travelers} travellers</span>
          </div>
        </div>
      </div>

      <h3 style={{ fontSize: 15, margin: "0 0 8px" }}>Includes</h3>
      <ul className="includes">
        {trip.includes.map((item) => (
          <li key={item}><span className="tick">✓</span>{item}</li>
        ))}
      </ul>

      <div className="range-box" style={{ marginTop: 22 }}>
        <strong>Happy with the plan?</strong>
        <div style={{ fontSize: 13.5, color: "var(--muted)", marginTop: 3 }}>
          Save your itinerary and start your adventure ✈
        </div>
      </div>

      <NavRow onBack={onBack} onNext={onNext}
              nextLabel={saving ? "Saving…" : "Save & download →"} nextDisabled={saving} />
    </div>
  );
}
