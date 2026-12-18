import { useState } from "react";
import { NavRow, Photo } from "./shared.jsx";

export default function Itinerary({ trip, onBack, onNext }) {
  const [active, setActive] = useState(0);
  const day = trip.day_plans[active];

  return (
    <div className="panel">
      <h2 style={{ textAlign: "center", margin: "0 0 4px", fontSize: 22 }}>
        Your {trip.request.days}-day trip to {trip.request.destination}
      </h2>
      <p style={{ textAlign: "center", color: "var(--muted)", fontSize: 14, margin: "0 0 22px" }}>
        A personalised itinerary just for you
      </p>

      <div className="day-tabs" role="tablist">
        {trip.day_plans.map((d, i) => (
          <button
            key={d.day}
            role="tab"
            aria-selected={i === active}
            className={`day-tab ${i === active ? "on" : ""}`}
            onClick={() => setActive(i)}
          >
            Day {d.day}
          </button>
        ))}
      </div>

      <div className="day-layout">
        <Photo seed={active} icon="🏛" className="day-photo" />
        <div>
          <h3 style={{ margin: "0 0 16px", fontSize: 17 }}>Day {day.day}: {day.title}</h3>
          <div className="timeline">
            {day.activities.map((a, i) => (
              <div className="tl-item" key={i}>
                <div className="tl-time">{a.time}</div>
                <div className="tl-title">{a.title}</div>
              </div>
            ))}
          </div>
          {day.tip && (
            <div className="tip">
              <strong>💡 AI tip</strong>
              <div style={{ marginTop: 4 }}>{day.tip}</div>
            </div>
          )}
        </div>
      </div>

      <NavRow onBack={onBack} onNext={onNext} />
    </div>
  );
}
