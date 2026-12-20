# AI Portfolio Assistant — API

RAG assistant that answers questions about Sory's background, skills and projects.
Python · FastAPI · multilingual embeddings (fastembed, runs locally) · Claude API.

## Run locally

```bash
cd api
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
node build_kb.mjs                      # rebuild knowledge.json after editing app/src/data.js
.venv/bin/uvicorn app:app --port 8000
```

Claude credentials: `ant auth login` on your machine, or set `ANTHROPIC_API_KEY`
(on a server, always the key, stored in the host's secret settings).
Without credentials the assistant still works in "offline" mode: short answers built from the knowledge base, and it says so when it does not know.

## Deploy

- Start command: `uvicorn app:app --host 0.0.0.0 --port $PORT`
- Env vars: `ANTHROPIC_API_KEY`, `ALLOWED_ORIGINS=https://your-portfolio-domain`
- Site: build it with `VITE_ASSISTANT_URL=https://your-api-domain npm run build`
