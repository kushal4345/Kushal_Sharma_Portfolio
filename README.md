# Kushal Sharma — The Control Room Portfolio

An interactive LangGraph-style agent orchestration portfolio built for **Kushal Sharma** (Final-year B.Tech CSE, Backend & AI Engineer).

## Architecture
- **`web/`** — Next.js (App Router, TypeScript, Tailwind CSS, Framer Motion)
  - `/` — Interactive 9-node Control Room graph with auto-run sequence, Autops retry state, and slide-over project case files
  - `/readable` — Linear, high-speed Server Component incident-brief version (`Skip to readable version`)
  - `/status` — Live in-memory telemetry (`uptime`, `requests`, `p50/p95`) + clearly labeled sample build/Lighthouse metrics
  - `/api/me` — Clean JSON profile
  - `/api/ask` — Streaming proxy to the FastAPI RAG service with automatic static grounded fallback
  - `curl` User-Agent on `/` returns an ASCII business card (`text/plain`)
  - `Cmd/Ctrl+K` Command Palette, console easter egg, and view-source comment
- **`api/`** — FastAPI + FAISS RAG service
  - Indexes `web/src/data/kb/*.md` using deterministic embeddings + FAISS `IndexFlatIP`
  - Optional LLM synthesis via `LLM_API_KEY` / `LLM_BASE_URL` / `LLM_MODEL` (configured for Groq in `api/.env`)
  - Rate limiting (`Redis` with automatic in-memory sliding-window fallback) + prompt-injection guard

## Editing Content
All portfolio facts, metrics, `[FILL: ...]` placeholders, graph nodes, and case files live in:
- [`web/src/data/content.ts`](web/src/data/content.ts)
- [`web/src/data/kb/*.md`](web/src/data/kb/) (for Ask Kushal RAG)
- Place your real resume PDF at `web/public/Kushal_Sharma_Resume.pdf`.

## Local Development

### 1. Frontend (`web/`)
```bash
cd web
npm install
npm run dev
```
Open `http://localhost:3000`.

### 2. RAG API (`api/`)
```bash
cd api
pip install -r requirements.txt
uvicorn main:app --host 127.0.0.1 --port 8000
```
If `api/` is not running, `/api/ask` automatically falls back to `web/src/lib/staticRagFallback.ts`.
