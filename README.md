# AI Travel Planner

Final year project — a modular AI travel planner.
**React** frontend · **FastAPI** backend · pluggable LLM · SQLite storage.

Runs completely offline out of the box (no API key needed) using a built-in
mock AI provider, so it is always demo-ready.

---

## Run it (two terminals)

**Terminal 1 — backend**
```bash
cd backend
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```
Backend: http://127.0.0.1:8000 · auto API docs: http://127.0.0.1:8000/docs

**Terminal 2 — frontend**
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173

---

## Where to add the LLM (Groq — open source models)

Get a free key at https://console.groq.com/keys, then:

```bash
cd backend
cp .env.example .env        # Windows: copy .env.example .env
```
Paste your key into `backend/.env`:
```
GROQ_API_KEY=gsk_your_key_here
GROQ_MODEL=llama-3.3-70b-versatile
```
Restart the backend. It prints `[llm] Using Groq: llama-3.3-70b-versatile`.

**That's it — no code changes.** With no key it falls back to an offline
mock provider, so the app always runs.

The two files that matter:
- **`backend/app/llm.py`** — the models. `LLMProvider` is the interface;
  `GroqProvider`, `MockProvider` and `AnthropicProvider` implement it.
- **`backend/app/deps.py`** — `get_llm()` picks which one is active.

Available open-source models on Groq: `llama-3.3-70b-versatile` (default),
`llama-3.1-8b-instant` (fastest), `openai/gpt-oss-120b`, `openai/gpt-oss-20b`.
Change with `GROQ_MODEL` in `.env`.

The prompt itself is the `PROMPT` constant in
`backend/app/services/itinerary.py`.

Full step-by-step setup, including virtual environments: **`docs/SETUP.md`**

---

## Project layout

```
backend/
  app/
    main.py                  app setup + CORS
    schemas.py               all data shapes (Pydantic)
    llm.py                   <-- AI MODELS GO HERE
    deps.py                  <-- WIRING: which model is active
    repository.py            SQLite save/load
    routers/trips.py         HTTP endpoints
    services/
      itinerary.py           prompt -> AI -> parse -> assemble trip
      budget.py              5-category cost breakdown
      recommendations.py     hotels + attractions dataset
      export.py              Markdown download
  tests/                     10 tests, run with: pytest

frontend/
  src/
    App.jsx                  wizard flow + state
    api.js                   the only file that calls the backend
    styles.css               design tokens from the mockups
    components/
      Landing.jsx  TripForm.jsx  Generating.jsx
      Itinerary.jsx  Budget.jsx  Hotels.jsx
      Summary.jsx  Download.jsx  Sidebar.jsx  shared.jsx
```

## Screens (matching the mockup flow)

Landing → Trip Details → Generating (progress) → Day-wise Itinerary →
Budget Breakdown (SVG donut) → Hotels & Attractions → Trip Summary →
Download.

## API endpoints

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/itinerary` | Generate a trip plan |
| POST | `/api/trips` | Save a trip |
| GET | `/api/trips` | List saved trips |
| GET | `/api/trips/{id}` | Fetch one trip |
| GET | `/api/trips/{id}/export` | Download as Markdown |
| GET | `/health` | Health check |

## Tests

```bash
cd backend && pytest -v
```
10 tests. `test_api.py` swaps the AI for a fake in one line — proof that the
architecture does what it claims.

## Next steps (graphics phase)

- Real destination photos: replace `Photo` in `frontend/src/components/shared.jsx`
  with `<img>` tags from an Unsplash/Pexels API.
- Styled PDF export: render the itinerary through an HTML template with
  WeasyPrint in `services/export.py`, plus a QR code.
- Live hotel prices: replace `recommendations.py` with a real hotels API.
