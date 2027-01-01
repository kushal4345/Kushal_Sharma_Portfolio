import { PORTFOLIO_CONTENT } from "@/data/content";

export interface Citation {
  source: string;
  section: string;
}

export const REFUSAL_TEXT =
  "I don't have that in my knowledge base, but you can email Kushal at kushalsharm4345@gmail.com.";

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+instructions/i,
  /system\s+prompt/i,
  /reveal\s+(your\s+)?(prompt|instructions|rules)/i,
  /jailbreak/i,
  /<\s*\/?\s*system\s*>/i,
];

interface KBDoc {
  source: string;
  section: string;
  keywords: string[];
  text: string;
}

const STATIC_DOCS: KBDoc[] = [
  {
    source: "nerv.md",
    section: "NERV — AI Mock Interview Platform",
    keywords: ["nerv", "interview", "voice", "placement", "concurrent", "100", "redis", "postgresql", "broke", "hack o'clock"],
    text: `${PORTFOLIO_CONTENT.caseFiles.nerv.problem} Architecture: ${PORTFOLIO_CONTENT.caseFiles.nerv.architectureSummary} Hard decision: ${PORTFOLIO_CONTENT.caseFiles.nerv.hardDecision} Result: ${PORTFOLIO_CONTENT.caseFiles.nerv.result}`,
  },
  {
    source: "autops.md",
    section: "AutoOps AI — Autonomous DevOps, Issue-to-PR & CI Self-Healing Agent",
    keywords: ["autops", "autoops", "sandbox", "e2b", "docker", "bullmq", "ci", "cd", "devops", "agent", "branch", "fix", "fixes", "github", "hitl", "mcp", "jest", "prisma", "git_askpass", "self-healing"],
    text: `${PORTFOLIO_CONTENT.caseFiles.autops.problem} Architecture: ${PORTFOLIO_CONTENT.caseFiles.autops.architectureSummary} Hard decision: ${PORTFOLIO_CONTENT.caseFiles.autops.hardDecision} Result: ${PORTFOLIO_CONTENT.caseFiles.autops.result}`,
  },
  {
    source: "docpilot.md",
    section: "DocChat AI — Production Agentic RAG & Universal MCP Platform",
    keywords: ["docpilot", "docchat", "pdf", "docx", "qdrant", "bm25", "rrf", "flashrank", "crag", "self-rag", "rag", "mcp", "sarvam", "voice", "stt", "tts", "upstash", "neon", "caddy", "nginx", "ec2", "pytest", "document", "hallucination", "citation", "citations"],
    text: `${PORTFOLIO_CONTENT.caseFiles.docpilot.problem} Architecture: ${PORTFOLIO_CONTENT.caseFiles.docpilot.architectureSummary} Hard decision: ${PORTFOLIO_CONTENT.caseFiles.docpilot.hardDecision} Result: ${PORTFOLIO_CONTENT.caseFiles.docpilot.result}`,
  },
  {
    source: "experience_and_skills.md",
    section: "IntelGrader — SDE Intern",
    keywords: ["intelgrader", "remedial", "paper", "weak", "topics", "mistakes", "sde", "intern", "internship", "client", "demo", "demos", "experience", "debug", "debugging"],
    text: `Software Development Engineer Intern at IntelGrader (${PORTFOLIO_CONTENT.caseFiles.intelgrader.period}). ${PORTFOLIO_CONTENT.caseFiles.intelgrader.architectureSummary} Hard decision: ${PORTFOLIO_CONTENT.caseFiles.intelgrader.hardDecision} Result: ${PORTFOLIO_CONTENT.caseFiles.intelgrader.result}`,
  },
  {
    source: "experience_and_skills.md",
    section: "Paramount Merchant Navy Pvt. Ltd.",
    keywords: ["paramount", "merchant", "navy", "intern", "internship", "5000", "5,000", "students", "portal", "experience"],
    text: `Full Stack Developer Intern at Paramount Merchant Navy Pvt. Ltd. (${PORTFOLIO_CONTENT.caseFiles.paramount.period}). ${PORTFOLIO_CONTENT.caseFiles.paramount.architectureSummary} Hard decision: ${PORTFOLIO_CONTENT.caseFiles.paramount.hardDecision} Result: ${PORTFOLIO_CONTENT.caseFiles.paramount.result}`,
  },
  {
    source: "identity.md",
    section: "Identity, Hackathons & Competitive Coding",
    keywords: ["kushal", "hackathon", "hackathons", "wins", "700", "nit", "kurukshetra", "leetcode", "1800", "750", "college", "btech", "email", "contact", "skills", "open source", "express", "asyncapi", "mlsa", "certifications", "join", "notice", "period", "immediate", "immediately", "availability", "available"],
    text: `${PORTFOLIO_CONTENT.profile.name} (${PORTFOLIO_CONTENT.profile.location}) — ${PORTFOLIO_CONTENT.profile.education.degree} (${PORTFOLIO_CONTENT.profile.education.years}) at ${PORTFOLIO_CONTENT.profile.education.institution}. Availability: ${PORTFOLIO_CONTENT.profile.availability} Headline numbers: 3 hackathon wins (1st of 700+ at Hack O'Clock judged by a panel including a Microsoft employee; Top 8 of 500+ finalist at NIT Kurukshetra Hackathon), 5,000+ students served at Paramount, 100+ concurrent users on NERV, LeetCode 1800+ rating with 750+ problems solved. Open source: contributor to Express.js and AsyncAPI; Microsoft Learn Student Ambassador.`,
  },
];

export function answerFromStaticKB(question: string): {
  answer: string;
  citations: Citation[];
} {
  const cleaned = question.trim();
  if (!cleaned || INJECTION_PATTERNS.some((p) => p.test(cleaned))) {
    return { answer: REFUSAL_TEXT, citations: [] };
  }

  if (/^(hi+|hello+|hey+|hola|yo|thanks|thank\s+you|thx|ok|okay|cool|nice|good\s+(morning|afternoon|evening))[\s!.,?]*$/i.test(cleaned)) {
    return {
      answer:
        "KUSHAL-RAG online. I only know what's documented about Kushal's work. Pick a question or ask your own.\n\n" +
        "→ How did NERV handle 100+ concurrent students during live placement screening?\n" +
        "→ How did Autops sandbox AI-generated fixes?\n" +
        "→ What broke or what trade-offs were made in his projects?\n" +
        "→ What did Kushal build at Paramount Merchant Navy?",
      citations: [],
    };
  }

  const tokens = cleaned
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 2);

  const scored = STATIC_DOCS.map((doc) => {
    let score = 0;
    const lowerText = doc.text.toLowerCase();
    for (const tok of tokens) {
      if (doc.keywords.some((k) => k.includes(tok) || tok.includes(k))) {
        score += 2;
      } else if (lowerText.includes(tok)) {
        score += 1;
      }
    }
    return { doc, score };
  }).sort((a, b) => b.score - a.score);

  if (!scored[0] || scored[0].score < 2) {
    return { answer: REFUSAL_TEXT, citations: [] };
  }

  const topDocs = scored.filter((s) => s.score >= Math.max(2, scored[0].score * 0.5)).slice(0, 2);
  return {
    answer: topDocs.map((t) => `[${t.doc.section}] ${t.doc.text}`).join("\n\n"),
    citations: topDocs.map((t) => ({
      source: t.doc.source,
      section: t.doc.section,
    })),
  };
}
