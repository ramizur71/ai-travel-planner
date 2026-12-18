import { useEffect, useState } from "react";

const STAGES = [
  "Analysing destinations",
  "Finding best attractions",
  "Optimising your schedule",
  "Finalising itinerary",
];

// Purely cosmetic progress while the real request is in flight.
export default function Generating() {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const id = setInterval(
      () => setStage((s) => (s < STAGES.length - 1 ? s + 1 : s)),
      1400
    );
    return () => clearInterval(id);
  }, []);

  const percent = Math.round(((stage + 1) / (STAGES.length + 1)) * 100);

  return (
    <div className="panel generating">
      <div className="bot">🤖</div>
      <h2 style={{ margin: "0 0 6px", fontSize: 21 }}>Generating your perfect itinerary…</h2>
      <p style={{ color: "var(--muted)", fontSize: 14, margin: 0 }}>
        Our AI is analysing the best options for you.
      </p>

      <div className="progress-track" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
        <div className="progress-fill" style={{ width: `${percent}%` }} />
      </div>
      <div style={{ fontSize: 13, color: "var(--muted)" }}>{percent}%</div>

      <div className="checklist">
        {STAGES.map((label, i) => (
          <div className={`check-row ${i <= stage ? "done" : ""}`} key={label}>
            <span className="check-mark">{i < stage ? "✓" : i === stage ? "◐" : "○"}</span>
            {label}
          </div>
        ))}
      </div>

      <div className="notice">This may take a few seconds. Please don't close this window.</div>
    </div>
  );
}
