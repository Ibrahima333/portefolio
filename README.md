# Portfolio — Sory Ibrahima Keita

Personal portfolio (FR / EN) of a Big Data student training to become a Data & AI engineer, with an AI assistant that answers questions about the profile.

```
app/   → the website (React + Vite, static build)
api/   → the AI Portfolio Assistant (Python · FastAPI · RAG · Claude API)
```

## Run locally

```bash
cd app && npm install && npm run dev
```

Assistant (optional, in a second terminal):

```bash
cd api
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
.venv/bin/uvicorn app:app --port 8000
```

Without Claude credentials the assistant still answers in offline mode.

## Deploy

### 1. Website (static) — Vercel, Netlify or Cloudflare Pages

| Setting | Value |
|---|---|
| Root directory | `app` |
| Build command | `npm run build` |
| Output directory | `dist` |
| Environment variable | `VITE_ASSISTANT_URL=https://<your-api-domain>` |

### 2. Assistant API — Render, Railway or Fly.io

| Setting | Value |
|---|---|
| Root directory | `api` |
| Build command | `pip install -r requirements.txt` |
| Start command | `uvicorn app:app --host 0.0.0.0 --port $PORT` |
| Environment variables | `ANTHROPIC_API_KEY`, `ALLOWED_ORIGINS=https://<your-site-domain>`, `EMBEDDINGS=off` (512 MB plans) |

Set the key in the host's secret settings — never commit it (`.env` files are git-ignored; see `.env.example`).

## Update the content

1. Edit `app/src/data.js` (projects, activities, certificates, skills, personal info).
2. Rebuild the assistant's knowledge: `cd api && node build_kb.mjs`.
3. Redeploy both.
