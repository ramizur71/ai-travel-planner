# Setup guide

Two separate environments: Python for the backend, Node for the frontend.

---

## Backend — Python virtual environment

A virtual environment keeps this project's packages separate from the rest
of your system, so nothing conflicts.

### Create it (once)

**Windows (PowerShell or CMD)**
```bat
cd backend
python -m venv .venv
.venv\Scripts\activate
```

**macOS / Linux**
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
```

Once active, your prompt shows `(.venv)` at the start. That's how you know
it worked.

### Install packages (once)
```bash
pip install -r requirements.txt
```

### Run the server (every time)
```bash
uvicorn app.main:app --reload
```
Backend runs at http://127.0.0.1:8000 · API docs at http://127.0.0.1:8000/docs

### Leaving and returning
```bash
deactivate          # exit the environment
```
Next time, just re-run the activate command. No need to create or install again.

**Note:** `.venv/` is in `.gitignore`. Never commit it — the whole point is
that anyone can recreate it from `requirements.txt`.

---

## Frontend — Node (no virtual environment needed)

Node.js doesn't use virtual environments. `npm install` already installs
everything **locally** into `frontend/node_modules/`, which is the same
isolation a venv gives you in Python. Nothing is installed system-wide.

```bash
cd frontend
npm install         # once — creates node_modules/
npm run dev         # every time
```
Frontend runs at http://localhost:5173

`node_modules/` is gitignored, exactly like `.venv/`. Anyone can rebuild it
from `package.json` + `package-lock.json`.

**If you want isolated Node *versions* too** (the closest equivalent to a
venv), use `nvm`:
```bash
nvm install 20
nvm use 20
```

### Quick comparison for your report

| | Python (backend) | Node (frontend) |
|---|---|---|
| Isolation tool | `venv` | built into npm |
| Folder created | `.venv/` | `node_modules/` |
| Dependency file | `requirements.txt` | `package.json` |
| Lock file | — | `package-lock.json` |
| Install command | `pip install -r requirements.txt` | `npm install` |
| Must activate? | Yes | No |

---

## Connecting the open-source LLM (Groq)

Groq runs open-weight models (Meta's Llama, OpenAI's GPT-OSS) on their own
hardware. It is very fast and has a free tier — good for a student project.

### 1. Get a free API key
Sign up at https://console.groq.com and create a key under **API Keys**.
It looks like `gsk_...`.

### 2. Put it in a `.env` file
```bash
cd backend
cp .env.example .env        # Windows: copy .env.example .env
```
Open `backend/.env` and paste your key:
```
GROQ_API_KEY=gsk_your_actual_key_here
GROQ_MODEL=llama-3.3-70b-versatile
```

### 3. Restart the backend
```bash
uvicorn app.main:app --reload
```
You should see this in the terminal:
```
[llm] Using Groq: llama-3.3-70b-versatile
```
If the key is missing you'll see the offline fallback instead:
```
[llm] No API key found -- using the offline MockProvider.
```

**That's the entire integration.** No other file changes. `deps.py` reads the
key and injects `GroqProvider`; every service still only knows the
`LLMProvider` interface.

### Which model to pick

| Model ID | What it is | When to use |
|---|---|---|
| `llama-3.3-70b-versatile` | Meta Llama 3.3, 70B | Default. Best itinerary quality |
| `llama-3.1-8b-instant` | Meta Llama 3.1, 8B | Fastest and cheapest, good for testing |
| `openai/gpt-oss-120b` | OpenAI open-weight, 120B | Strong reasoning alternative |
| `openai/gpt-oss-20b` | OpenAI open-weight, 20B | Smaller, very fast |

Change it by editing `GROQ_MODEL` in `.env` — no code edit.
Model availability changes, so check https://console.groq.com/docs/models
if an ID stops working.

### Security note for the report
The key lives in `.env`, which is gitignored. It is **never** sent to the
React frontend — the browser only talks to your FastAPI backend, and the
backend talks to Groq. That is the correct pattern; putting an API key in
frontend code would expose it to anyone who opens DevTools.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `'uvicorn' is not recognized` | The venv isn't activated. Run the activate command again |
| Frontend shows "Couldn't reach the backend" | Backend isn't running, or it's not on port 8000 |
| `[llm] No API key found` but you made a `.env` | The file must be at `backend/.env`, named exactly `.env` (not `.env.txt`) |
| Groq returns an invalid-model error | The model ID changed. Check Groq's models page and update `GROQ_MODEL` |
| `ModuleNotFoundError: groq` | Run `pip install -r requirements.txt` inside the activated venv |
| CORS error in the browser console | Frontend must run on port 5173 (allowed in `main.py`) |
