import { NavRow, rupees } from "./shared.jsx";

const COLORS = ["#4f7cf7", "#7c3aed", "#f59e0b", "#fb923c", "#34d399"];

// Donut drawn with plain SVG arcs -- no charting library needed.
function Donut({ items, total }) {
  const R = 70, C = 2 * Math.PI * R;
  let offset = 0;

  return (
    <svg viewBox="0 0 200 200" width="100%" style={{ maxWidth: 230 }} role="img"
         aria-label={`Budget donut chart, total ${rupees(total)}`}>
      <g transform="translate(100,100) rotate(-90)">
        {items.map((item, i) => {
          const fraction = item.amount / total;
          const dash = `${C * fraction} ${C * (1 - fraction)}`;
          const circle = (
            <circle key={item.category} r={R} fill="none" strokeWidth="28"
                    stroke={COLORS[i % COLORS.length]}
                    strokeDasharray={dash} strokeDashoffset={-offset} />
          );
          offset += C * fraction;
          return circle;
        })}
      </g>
      <text x="100" y="94" textAnchor="middle" fontSize="10" fill="#6b7280">TOTAL BUDGET</text>
      <text x="100" y="114" textAnchor="middle" fontSize="19" fontWeight="700" fill="#1f2937">
        {rupees(total)}
      </text>
    </svg>
  );
}

export default function Budget({ trip, onBack, onNext }) {
  const { budget, request } = trip;

  return (
    <div className="panel">
      <h2 style={{ margin: "0 0 4px", fontSize: 21 }}>Budget breakdown</h2>
      <p style={{ color: "var(--muted)", fontSize: 14, margin: "0 0 24px" }}>
        Estimated cost details for your {request.days}-day trip
      </p>

      <div className="budget-layout">
        <Donut items={budget.items} total={budget.total} />
        <div>
          {budget.items.map((item, i) => (
            <div className="legend-row" key={item.category}>
              <span className="dot" style={{ background: COLORS[i % COLORS.length] }} />
              {item.category}
              <span className="legend-amt">{rupees(item.amount)}</span>
              <span className="legend-pct">{item.percent}%</span>
            </div>
          ))}
          <div className="legend-row" style={{ borderBottom: "none", fontWeight: 700, paddingTop: 14 }}>
            Total
            <span className="legend-amt">{rupees(budget.total)}</span>
            <span className="legend-pct" />
          </div>
        </div>
      </div>

      <div className="range-box">
        <div style={{ fontSize: 12.5, color: "var(--muted)", marginBottom: 3 }}>Your budget range</div>
        <strong>{rupees(request.budget_min)} – {rupees(request.budget_max)}</strong>
      </div>

      <div className={`banner ${budget.within_budget ? "ok" : "over"}`}>
        {budget.within_budget ? "✓ " : "⚠ "}{budget.message}
      </div>

      <NavRow onBack={onBack} onNext={onNext} />
    </div>
  );
}
