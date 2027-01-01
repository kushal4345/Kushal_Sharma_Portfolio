# Project 2: AutoOps AI — Autonomous DevOps, Issue-to-PR & CI Self-Healing Agent

- **Stack:** Node.js, Express, React, PostgreSQL (Prisma), Redis, BullMQ, E2B Sandboxes, LangGraph, Gemini/Groq, GitHub API, MCP, Jest
- **Live Demo:** https://ai-devops-agent-ruby.vercel.app
- **Autonomous Solver & Sandboxing:** Clones repositories into isolated E2B cloud sandboxes, diagnoses failing tests or GitHub issues, generates verified patches via a pluggable solver (Gemini Interactions/Antigravity API + LangGraph multi-model fallback across Gemini & Groq), and runs auto-discovered lint, typecheck, and affected-package monorepo checks.
- **CI Self-Healing Pipeline:** Asynchronous GitHub Actions CI self-healing pipeline using BullMQ + Redis that monitors PR checks without blocking workers, classifies failures (code regression vs. flaky vs. pre-existing/infra), reproduces errors locally, pushes automated fixes, and stops early on repeated error fingerprints.
- **HITL Governance & Security:** Human-in-the-Loop (HITL) PR governance staging full diffs and editable PR drafts for explicit approval before opening PRs. Prevents shell injection via `git commit -F`, isolates GitHub credentials with ephemeral `GIT_ASKPASS` helpers, and secures cross-site GitHub OAuth with single-use code exchange and JWT refresh.
- **MCP Server:** Exposed as a fail-closed Model Context Protocol (MCP) server over both Streamable HTTP (`/mcp`) and stdio transports with 7 tools (`solve_file_issue`, `get_job_status`, `approve_job_pr`, etc.), enabling external AI clients like DocChat AI to trigger automated bug fixes and PR creation directly.
- **Testing:** Backed by 96 automated Jest/Supertest tests.
