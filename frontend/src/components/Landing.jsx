import { Photo } from "./shared.jsx";

const FEATURES = [
  ["✨", "AI-powered itineraries", "Smart and personalised plans"],
  ["⏱", "Time & money saver", "Optimised for your budget"],
  ["🌍", "Curated experiences", "Discover the best around"],
];

const POPULAR = [
  { name: "Bali", country: "Indonesia", icon: "🏝" },
  { name: "Jaipur", country: "India", icon: "🏰" },
  { name: "Delhi", country: "India", icon: "🕌" },
  { name: "Goa", country: "India", icon: "🌴" },
];

export default function Landing({ onStart }) {
  return (
    <div style={{ maxWidth: 1080, margin: "0 auto", padding: "22px 28px 60px" }}>
      <section className="hero">
        <h1>Plan your perfect trip<br />with the power of AI</h1>
        <p>Tell us your preferences and let our AI build a day-by-day itinerary made just for you.</p>
        <button className="btn btn-lg" onClick={() => onStart()}>Plan my trip ✈</button>
      </section>

      <div className="feature-row">
        {FEATURES.map(([icon, title, sub]) => (
          <div className="feature" key={title}>
            <div style={{ fontSize: 20, marginBottom: 6 }}>{icon}</div>
            <div className="feature-title">{title}</div>
            <div className="feature-sub">{sub}</div>
          </div>
        ))}
      </div>

      <h2 className="section-title">Popular destinations</h2>
      <p className="section-sub">Explore some of our most loved places</p>
      <div className="dest-grid">
        {POPULAR.map((d, i) => (
          <button className="dest-card" key={d.name} onClick={() => onStart(`${d.name}, ${d.country}`)}>
            <Photo seed={i} icon={d.icon} className="dest-photo" />
            <div className="dest-body">
              <div className="dest-name">{d.name}</div>
              <div className="dest-country">{d.country}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
