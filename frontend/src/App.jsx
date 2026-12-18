import { useState } from "react";
import { api } from "./api.js";
import Sidebar from "./components/Sidebar.jsx";
import Landing from "./components/Landing.jsx";
import TripForm from "./components/TripForm.jsx";
import Generating from "./components/Generating.jsx";
import Itinerary from "./components/Itinerary.jsx";
import Budget from "./components/Budget.jsx";
import Hotels from "./components/Hotels.jsx";
import Summary from "./components/Summary.jsx";
import Download from "./components/Download.jsx";

const STEPS = ["Trip Details", "Itinerary", "Budget", "Hotels", "Summary", "Download"];

const BLANK_FORM = {
  traveler_name: "",
  origin: "Kolkata, India",
  destination: "",
  days: 5,
  travelers: 2,
  budget_min: 40000,
  budget_max: 60000,
  interests: [],
};

export default function App() {
  const [screen, setScreen] = useState("landing");   // landing | wizard | generating
  const [step, setStep] = useState(0);
  const [furthest, setFurthest] = useState(0);
  const [form, setForm] = useState(BLANK_FORM);
  const [trip, setTrip] = useState(null);
  const [tripId, setTripId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const goTo = (i) => {
    setStep(i);
    setFurthest((f) => Math.max(f, i));
  };

  const startPlanning = (destination = "") => {
    setForm({ ...BLANK_FORM, destination });
    setScreen("wizard");
    setStep(0);
    setFurthest(0);
    setError("");
  };

  async function generate() {
    setError("");
    setScreen("generating");
    try {
      const payload = { ...form, days: Number(form.days), travelers: Number(form.travelers) };
      const result = await api.generateItinerary(payload);
      setTrip(result);
      setScreen("wizard");
      goTo(1);
    } catch (err) {
      setScreen("wizard");
      setStep(0);
      setError(
        "Couldn't reach the backend. Make sure it's running on port 8000 " +
        `(uvicorn app.main:app --reload). Details: ${err.message}`
      );
    }
  }

  async function saveAndContinue() {
    setSaving(true);
    try {
      const { id } = await api.saveTrip(trip);
      setTripId(id);
      goTo(5);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function downloadFile() {
    const markdown = await api.exportMarkdown(tripId);
    const url = URL.createObjectURL(new Blob([markdown], { type: "text/markdown" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${trip.request.destination.split(",")[0].toLowerCase()}-itinerary.md`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const restart = () => {
    setTrip(null);
    setTripId(null);
    setScreen("landing");
  };

  return (
    <>
      <header className="topbar">
        <div className="logo">
          <span className="logo-mark">✈</span> AI Travel Planner
        </div>
        <div className="topbar-right">
          {screen !== "landing" && (
            <button className="btn btn-ghost" onClick={restart} style={{ padding: "8px 14px" }}>
              Start over
            </button>
          )}
          <div className="avatar">{(form.traveler_name || "T").charAt(0).toUpperCase()}</div>
        </div>
      </header>

      {screen === "landing" ? (
        <Landing onStart={startPlanning} />
      ) : (
        <div className="shell">
          <Sidebar steps={STEPS} current={step} furthest={furthest} onJump={goTo} />
          <main>
            {screen === "generating" && <Generating />}

            {screen === "wizard" && step === 0 && (
              <TripForm form={form} setForm={setForm} onSubmit={generate} error={error} />
            )}
            {screen === "wizard" && step === 1 && trip && (
              <Itinerary trip={trip} onBack={() => goTo(0)} onNext={() => goTo(2)} />
            )}
            {screen === "wizard" && step === 2 && trip && (
              <Budget trip={trip} onBack={() => goTo(1)} onNext={() => goTo(3)} />
            )}
            {screen === "wizard" && step === 3 && trip && (
              <Hotels trip={trip} onBack={() => goTo(2)} onNext={() => goTo(4)} />
            )}
            {screen === "wizard" && step === 4 && trip && (
              <Summary trip={trip} onBack={() => goTo(3)} onNext={saveAndContinue} saving={saving} />
            )}
            {screen === "wizard" && step === 5 && trip && (
              <Download trip={trip} tripId={tripId} onDownload={downloadFile} onRestart={restart} />
            )}
          </main>
        </div>
      )}
    </>
  );
}
