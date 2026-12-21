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

## Memory: two retrieval modes

| Mode | Setting | RAM | Notes |
|---|---|---|---|
| Embeddings | `EMBEDDINGS=on` | ~800 MB | Multilingual MiniLM model (fastembed) + keyword bonus |
| Light | `EMBEDDINGS=off` | ~115 MB | TF-IDF cosine + the same keyword bonus, no model to load |

Default is `EMBEDDINGS=auto`: embeddings only if the host reports at least 1.5 GB of RAM, light mode otherwise.
On Render's free plan (512 MB), set `EMBEDDINGS=off` explicitly to be sure: with embeddings the service is killed ("Out of memory").
At startup the API logs one line, e.g. `[assistant] retrieval=tf-idf (EMBEDDINGS='off', memory available=512 MB, ...)`.
Measured on 24 reference questions: the right passage is in the top 3 for 24/24 (light) vs 23/24 (embeddings).

## Deploy

- Start command: `uvicorn app:app --host 0.0.0.0 --port $PORT`
- Env vars: `ANTHROPIC_API_KEY`, `ALLOWED_ORIGINS=https://your-portfolio-domain`, and `EMBEDDINGS=off` on a 512 MB host
- Site: build it with `VITE_ASSISTANT_URL=https://your-api-domain npm run build`
