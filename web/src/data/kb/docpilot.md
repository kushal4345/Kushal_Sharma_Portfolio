# Project 3: DocChat AI — Production Agentic RAG & Universal MCP Platform

- **Stack:** Python, FastAPI, React, TypeScript, Tailwind CSS, Qdrant, BM25, FlashRank, Neon PostgreSQL, Upstash Redis, Gemini / Groq LLMs, Sarvam AI (STT/TTS), Model Context Protocol (MCP), Docker, Nginx, Caddy, AWS EC2
- **Live Demo:** https://3.110.194.252.sslip.io
- **GitHub:** https://github.com/kushal4345/DocChat_Ai
- **Agentic Hybrid RAG Engine:** Combines dense vector search (Qdrant), sparse BM25 with Reciprocal Rank Fusion (RRF), FlashRank cross-encoder reranking, Parent-Child chunking, CRAG grading with live web-search fallback, and Self-RAG citation verification.
- **Universal MCP Host & GitHub Explorer:** Built with the official MCP SDK (Streamable HTTP, SSE, Stdio), enabling 1-request repo tarball inspection, streaming Map-Reduce file-by-file explanations, RAG codebase indexing, and schema-aware error dispatch directly to external MCP agents such as AutoOps AI.
- **Multimodal, Voice & Auth:** Supports PDF/DOCX/image vision analysis, Sarvam AI Speech-to-Text/Text-to-Speech, JWT + GitHub OAuth multi-tenant authentication, and multi-layer Upstash Redis caching (semantic query cache, L2 embedding cache, prompt caching, and distributed rate limiting).
- **Deployment & Testing:** Containerized and deployed to AWS EC2 with Docker Compose, Nginx reverse proxy (SSE streaming), and automated Caddy HTTPS, backed by 49 automated unit and end-to-end pytest tests.
