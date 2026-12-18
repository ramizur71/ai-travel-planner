// The step rail from the mockups. Completed steps show a green tick.
const ICONS = {
  "Trip Details": "👤", Itinerary: "🗓", Budget: "💰",
  Hotels: "🏨", Summary: "📋", Download: "⬇",
};

export default function Sidebar({ steps, current, furthest, onJump }) {
  return (
    <nav className="sidebar" aria-label="Trip planning steps">
      {steps.map((name, i) => {
        const done = i < furthest;
        const active = i === current;
        return (
          <button
            key={name}
            className={`step ${active ? "active" : ""} ${done ? "done" : ""}`}
            disabled={i > furthest}
            onClick={() => onJump(i)}
            aria-current={active ? "step" : undefined}
          >
            <span className="step-icon">{done && !active ? "✓" : ICONS[name]}</span>
            {name}
          </button>
        );
      })}
    </nav>
  );
}
