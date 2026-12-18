import { useState } from "react";
import { NavRow, Photo, Stars, rupees } from "./shared.jsx";

export default function Hotels({ trip, onBack, onNext }) {
  const [tab, setTab] = useState("hotels");

  return (
    <div className="panel">
      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === "hotels"}
                className={`tab ${tab === "hotels" ? "on" : ""}`} onClick={() => setTab("hotels")}>
          Hotels
        </button>
        <button role="tab" aria-selected={tab === "attractions"}
                className={`tab ${tab === "attractions" ? "on" : ""}`} onClick={() => setTab("attractions")}>
          Attractions
        </button>
      </div>

      {tab === "hotels" ? (
        <>
          <h3 style={{ margin: "0 0 14px", fontSize: 16 }}>Recommended hotels</h3>
          {trip.hotels.map((h, i) => (
            <div className="hotel" key={h.name}>
              <Photo seed={i + 2} icon="🏨" className="hotel-photo" />
              <div>
                <div className="hotel-name">{h.name}</div>
                <div style={{ marginTop: 3 }}><Stars rating={h.rating} /></div>
                <div className="hotel-meta">📍 {h.area} · includes breakfast</div>
              </div>
              <div className="hotel-price">
                <div className="price">{rupees(h.price_per_night)}</div>
                <div className="per-night">/ night</div>
              </div>
            </div>
          ))}
        </>
      ) : (
        <>
          <h3 style={{ margin: "0 0 14px", fontSize: 16 }}>Top attractions for you</h3>
          <div className="attr-grid">
            {trip.attractions.map((a, i) => (
              <div className="attr-card" key={a.name}>
                <Photo seed={i + 1} icon="📸" className="attr-photo" />
                <div className="attr-body">
                  {a.name}
                  <div className="stars" style={{ marginTop: 3 }}>★ {a.rating}</div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <NavRow onBack={onBack} onNext={onNext} />
    </div>
  );
}
