# Project 2: Autops — Autonomous AI DevOps Agent

- **Stack:** Node.js, Express.js, Redis, BullMQ, Docker, LangGraph
- **Purpose:** Analyzes GitHub repositories, runs tests, identifies CI/CD failures, and generates targeted code fixes.
- **Sandboxing & Concurrency:** Worker-based async job processing with Redis + BullMQ scales analysis across concurrent jobs. Every run is isolated inside Docker containers to safely clone, test, and validate AI-generated fixes before committing—preventing untrusted or broken edits from affecting the host or other jobs.
- **Feedback Loop:** LangGraph feedback loop edits code, creates `[AI-AGENT]` commits on separate branches, pushes to GitHub, and monitors CI/CD results.
