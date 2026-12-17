# Deployment Guide — Vercel (Frontend) + Render / Railway / Fly.io (FastAPI RAG)

## Part 1: Deploy the FastAPI RAG Service (`api/`)

### Option A: Render (Web Service)
1. Push this repository to GitHub (`.gitignore` excludes `api/.env`).
2. In Render, click **New → Web Service** and connect your GitHub repo.
3. Configure:
   - **Root Directory:** `.` (repo root, so `api/Dockerfile` can copy both `api/` and `web/src/data/kb/`)
   - **Environment:** `Docker`
   - **Dockerfile Path:** `api/Dockerfile`
4. Add Environment Variables in Render:
   - `LLM_API_KEY` = your Groq/OpenAI key
   - `LLM_BASE_URL` = `https://api.groq.com/openai/v1`
   - `LLM_MODEL` = `llama-3.1-8b-instant`
   - `CORS_ORIGINS` = `https://your-vercel-domain.vercel.app`
   - *(Optional)* `REDIS_URL` = your Redis connection string (falls back to in-memory if omitted)
5. Deploy and copy your Render URL (e.g. `https://kushal-rag.onrender.com`).

### Option B: Railway
1. Create a new Railway project from your GitHub repo.
2. Set **Dockerfile Path** to `api/Dockerfile` and **Root Directory** to `.`.
3. Set the same environment variables (`LLM_API_KEY`, `LLM_BASE_URL`, `LLM_MODEL`, `CORS_ORIGINS`, optional `REDIS_URL`).
4. Generate a public domain in Railway Networking settings.

### Option C: Fly.io
```bash
fly launch --dockerfile api/Dockerfile --no-deploy
fly secrets set LLM_API_KEY="your-key" LLM_BASE_URL="https://api.groq.com/openai/v1" LLM_MODEL="llama-3.1-8b-instant" CORS_ORIGINS="https://your-vercel-domain.vercel.app"
fly deploy
```

---

## Part 2: Deploy the Next.js Frontend (`web/`) on Vercel
1. In Vercel, click **Add New → Project** and select your GitHub repo.
2. Set **Root Directory** to `web`.
3. Framework Preset: **Next.js** (auto-detected).
4. Add Environment Variable:
   - `RAG_API_URL` = `https://your-fastapi-service-url` (from Part 1)
5. Deploy.
6. Verify after deploy:
   - `https://your-domain/` (Control Room graph)
   - `https://your-domain/readable` (Linear brief)
   - `https://your-domain/status` (Live telemetry)
   - `https://your-domain/api/me` (JSON profile)
   - `curl -A "curl/8.0" https://your-domain/` (ASCII business card)
