const INTERESTS = ["History", "Food", "Nature", "Adventure", "Shopping", "Nightlife", "Art & culture"];
const RANGES = [
  [20000, 40000], [40000, 60000], [60000, 100000], [100000, 200000],
];

export default function TripForm({ form, setForm, onSubmit, error }) {
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const toggleInterest = (name) =>
    setForm({
      ...form,
      interests: form.interests.includes(name)
        ? form.interests.filter((i) => i !== name)
        : [...form.interests, name],
    });

  const ready = form.origin.trim() && form.destination.trim();

  return (
    <div className="panel">
      <h2 style={{ margin: "0 0 4px", fontSize: 22 }}>Let's plan your trip</h2>
      <p style={{ color: "var(--muted)", fontSize: 14, margin: "0 0 24px" }}>
        Tell us a few details about your trip preferences.
      </p>

      {error && <div className="error">{error}</div>}

      <div className="field">
        <label className="label" htmlFor="name">Your name</label>
        <input id="name" className="input" value={form.traveler_name}
               onChange={set("traveler_name")} placeholder="Ramizur Rahman" />
      </div>

      <div className="field">
        <label className="label" htmlFor="origin">Starting point</label>
        <input id="origin" className="input" value={form.origin}
               onChange={set("origin")} placeholder="Kolkata, India" />
      </div>

      <div className="field">
        <label className="label" htmlFor="dest">Destination</label>
        <input id="dest" className="input" value={form.destination}
               onChange={set("destination")} placeholder="Delhi, India" />
      </div>

      <div className="grid-2">
        <div className="field">
          <label className="label" htmlFor="days">No. of days</label>
          <select id="days" className="select" value={form.days} onChange={set("days")}>
            {[2, 3, 4, 5, 6, 7, 10].map((d) => (
              <option key={d} value={d}>{d} days</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label className="label" htmlFor="travelers">Travellers</label>
          <select id="travelers" className="select" value={form.travelers} onChange={set("travelers")}>
            {[1, 2, 3, 4, 5, 6].map((t) => (
              <option key={t} value={t}>{t} {t === 1 ? "person" : "people"}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="field">
        <label className="label" htmlFor="budget">Total budget range (in INR)</label>
        <select
          id="budget"
          className="select"
          value={`${form.budget_min}-${form.budget_max}`}
          onChange={(e) => {
            const [min, max] = e.target.value.split("-").map(Number);
            setForm({ ...form, budget_min: min, budget_max: max });
          }}
        >
          {RANGES.map(([min, max]) => (
            <option key={min} value={`${min}-${max}`}>
              ₹{min.toLocaleString("en-IN")} – ₹{max.toLocaleString("en-IN")}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <span className="label">Interests</span>
        <div className="chips">
          {INTERESTS.map((name) => (
            <button
              key={name}
              type="button"
              className={`chip ${form.interests.includes(name) ? "on" : ""}`}
              aria-pressed={form.interests.includes(name)}
              onClick={() => toggleInterest(name)}
            >
              {name}
            </button>
          ))}
        </div>
      </div>

      <button className="btn btn-block btn-lg" onClick={onSubmit} disabled={!ready}>
        Generate AI itinerary ✨
      </button>
      <p style={{ textAlign: "center", fontSize: 12.5, color: "var(--muted)", marginTop: 14 }}>
        Our AI will create a personalised itinerary based on your preferences.
      </p>
    </div>
  );
}
