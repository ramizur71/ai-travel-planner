// Small pieces reused across screens.
export const rupees = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");

// Photo placeholders. Swap these for real <img> tags when you add an
// image API (Unsplash/Pexels) -- only this file changes.
const PALETTES = [
  ["#6d4aff", "#9d7bff"], ["#2bb6c9", "#5ed6c0"], ["#f59e0b", "#fbbf24"],
  ["#ef4d7a", "#fb8fa8"], ["#3b82f6", "#7cb0ff"], ["#10b981", "#5ee0ac"],
];

export function Photo({ seed = 0, icon = "📍", className = "", style = {} }) {
  const [a, b] = PALETTES[Math.abs(seed) % PALETTES.length];
  return (
    <div
      className={className}
      style={{ background: `linear-gradient(135deg, ${a}, ${b})`, ...style }}
      aria-hidden="true"
    >
      {icon}
    </div>
  );
}

export function Stars({ rating }) {
  return (
    <span className="stars">
      {"★".repeat(Math.round(rating))}
      <span style={{ color: "#6b7280", marginLeft: 5 }}>({rating}/5)</span>
    </span>
  );
}

export function NavRow({ onBack, onNext, nextLabel = "Next →", nextDisabled }) {
  return (
    <div className="nav-row">
      <button className="btn btn-ghost" onClick={onBack}>← Previous</button>
      <button className="btn" onClick={onNext} disabled={nextDisabled}>{nextLabel}</button>
    </div>
  );
}
