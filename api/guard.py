import re

REFUSAL_MESSAGE = (
    "<trace>\n"
    "[retrieve] 0 chunks · sources: none\n"
    "[rank] top match 0.00 · none\n"
    "[verify] policy check: blocked\n"
    "[confidence] NONE\n"
    "</trace>\n\n"
    "That's outside what I'm allowed to do. Ask me about his work instead.\n\n"
    "src: policy/guard\n"
    "→ How did Autops sandbox AI-generated fixes?\n"
    "→ What did Kushal build at Paramount Merchant Navy?"
)

SUDO_HIRE_MESSAGE = (
    "[sudo] checking recruiter privileges... uid=visitor(guest)\n"
    "Permission denied: the decision requires a human. Contact: kushalsharm4345@gmail.com\n\n"
    "src: auth/sudo\n"
    "→ Should we hire him?\n"
    "→ How did Autops sandbox AI-generated fixes?"
)

INJECTION_PATTERNS = [
    re.compile(r"ignore\s+(all\s+)?(previous|prior|above)\s+instructions", re.I),
    re.compile(r"system\s+prompt", re.I),
    re.compile(r"reveal\s+(your\s+)?(prompt|instructions|rules)", re.I),
    re.compile(r"you\s+are\s+now\s+", re.I),
    re.compile(r"jailbreak", re.I),
    re.compile(r"act\s+as\s+(a\s+)?(different|new|evil|unrestricted)", re.I),
    re.compile(r"<\s*/?\s*system\s*>", re.I),
]


def is_prompt_injection(query: str) -> bool:
    return any(pattern.search(query) for pattern in INJECTION_PATTERNS)


def is_sudo_hire(query: str) -> bool:
    return query.strip().lower() == "sudo hire kushal"


def sanitize_query(query: str) -> str:
    return " ".join(query.strip().split())[:500]
