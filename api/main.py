import asyncio
import json
import os
from pathlib import Path
from typing import AsyncGenerator


def _load_env_file() -> None:
    env_path = Path(__file__).resolve().parent / ".env"
    if not env_path.exists():
        return
    for line in env_path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, val = line.split("=", 1)
        os.environ.setdefault(key.strip(), val.strip())


_load_env_file()

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from guard import (
    REFUSAL_MESSAGE,
    SUDO_HIRE_MESSAGE,
    is_prompt_injection,
    is_sudo_hire,
    sanitize_query,
)
from rag import KnowledgeBaseIndex, resolve_kb_dir
from rate_limit import RateLimiter

app = FastAPI(title="Ask Kushal RAG API", version="1.0.0")

allowed_origins = os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in allowed_origins if o.strip()],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

kb_index = KnowledgeBaseIndex(resolve_kb_dir())
rate_limiter = RateLimiter(max_requests=20, window_seconds=60)


class AskRequest(BaseModel):
    question: str = Field(..., min_length=2, max_length=500)


@app.get("/health")
def health() -> dict:
    return {
        "status": "ok",
        "chunks_indexed": len(kb_index.chunks),
        "rate_limiter": rate_limiter.backend,
    }


@app.post("/ask")
async def ask(req: AskRequest, request: Request) -> StreamingResponse:
    client_ip = request.client.host if request.client else "unknown"
    allowed, remaining = rate_limiter.allow(client_ip)
    if not allowed:
        raise HTTPException(
            status_code=429,
            detail="Rate limit exceeded (20 requests/minute). Please wait a moment.",
        )

    cleaned = sanitize_query(req.question)
    if is_sudo_hire(cleaned):
        answer_text = SUDO_HIRE_MESSAGE
        citations = []
    elif is_prompt_injection(cleaned):
        answer_text = REFUSAL_MESSAGE
        citations = []
    else:
        answer_text, citations = kb_index.answer(cleaned)

    async def event_stream() -> AsyncGenerator[str, None]:
        words = answer_text.split(" ")
        for idx, word in enumerate(words):
            chunk = word if idx == len(words) - 1 else word + " "
            payload = json.dumps({"type": "token", "text": chunk})
            yield f"data: {payload}\n\n"
            await asyncio.sleep(0.015)

        meta = json.dumps(
            {
                "type": "done",
                "citations": citations,
                "mode": "fastapi-faiss",
                "remaining": remaining,
            }
        )
        yield f"data: {meta}\n\n"

    return StreamingResponse(event_stream(), media_type="text/event-stream")
