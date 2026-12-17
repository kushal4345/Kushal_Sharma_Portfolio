# Project 1: NERV — AI Mock Interview Platform

- **Stack:** Next.js, FastAPI, PostgreSQL, Redis, LangGraph
- **Scale & Usage:** Used for real placement screening at college with 100+ concurrent students during live assessments.
- **Capabilities:** Voice-based interviews powered by LangGraph agents for resume analysis, adaptive interview question generation, AI-based answer evaluation, and detailed performance feedback.
- **Architecture Decision:** Uses Redis + PostgreSQL for fast session handling and reliable result storage—active interview turn state lives in Redis to keep latency predictable under 100+ concurrent users, while final transcripts and evaluation scores are persisted to PostgreSQL.
- **Recognition:** Won 1st place among 700+ teams at Hack O'Clock (judged by a panel that included a Microsoft employee).
