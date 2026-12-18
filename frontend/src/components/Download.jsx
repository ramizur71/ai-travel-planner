import { rupees } from "./shared.jsx";

export default function Download({ trip, tripId, onDownload, onRestart }) {
  const r = trip.request;

  return (
    <div className="panel success-wrap">
      <div className="success-ring">✓</div>
      <h2 style={{ margin: "0 0 6px", fontSize: 21 }}>Your itinerary is ready!</h2>
      <p style={{ color: "var(--muted)", fontSize: 14, margin: "0 0 26px" }}>
        Your personalised travel plan has been generated successfully.
      </p>

      <div className="file-card">
        <div style={{ fontSize: 26 }}>📄</div>
        <div>
          <div style={{ fontWeight: 600, fontSize: 14 }}>{r.destination} itinerary</div>
          <div style={{ fontSize: 12.5, color: "var(--muted)" }}>
            {r.days} days · {r.travelers} travellers · {rupees(trip.budget.total)}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 380, margin: "0 auto", display: "grid", gap: 10 }}>
        <button className="btn btn-lg btn-block" onClick={onDownload}>Download itinerary ⬇</button>
        <button className="btn btn-ghost btn-lg btn-block" onClick={onRestart}>Plan another trip</button>
      </div>

      <div className="toast">✓ Saved to your trips (id #{tripId}).</div>
    </div>
  );
}
