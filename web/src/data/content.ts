export type NodeId =
  | "identity"
  | "nerv"
  | "autops"
  | "docpilot"
  | "paramount"
  | "opensource"
  | "hackathons"
  | "skills"
  | "contact";

export interface ProfileData {
  name: string;
  location: string;
  education: {
    degree: string;
    years: string;
    institution: string;
  };
  pitch: string;
  availability: string;
  email: string;
  links: {
    github: string;
    linkedin: string;
    leetcode: string;
    resumePdf: string;
  };
  headlineMetrics: Array<{
    label: string;
    value: string;
    detail: string;
    fill?: string;
  }>;
}

export interface ProjectScreenshot {
  src: string;
  label: string;
  caption: string;
}

export interface ProjectCaseFile {
  id: "nerv" | "autops" | "docpilot" | "paramount";
  title: string;
  subtitle: string;
  period?: string;
  stack: string[];
  screenshots?: ProjectScreenshot[];
  problem: string;
  architectureSummary: string;
  architectureNodes: Array<{ id: string; label: string; role: string }>;
  architectureEdges: Array<{ from: string; to: string; label?: string }>;
  hardDecision: string;
  whatBroke?: string;
  result: string;
  liveUrl?: string;
  repoUrl?: string;
}

export interface GraphNode {
  id: NodeId;
  code: string;
  label: string;
  kind: "core" | "project" | "experience" | "meta";
  size: "lg" | "md" | "sm";
  metricBadge: string;
  logLine: string;
  latencyMs: number;
  position: { x: number; y: number };
}

export interface GraphEdge {
  from: NodeId;
  to: NodeId;
  order: number;
}

export interface SkillLayer {
  layer: "Languages" | "Core CS" | "Backend" | "AI/ML" | "Frontend" | "DevOps";
  items: Array<{ name: string; dependsOn?: string[] }>;
}

export interface PortfolioContent {
  profile: ProfileData;
  nodes: GraphNode[];
  edges: GraphEdge[];
  caseFiles: Record<ProjectCaseFile["id"], ProjectCaseFile>;
  openSource: {
    summary: string;
    orgs: string[];
    contributions: Array<{
      org: string;
      focus: string;
      detail: string;
    }>;
    ambassador: string;
    ambassadorDetail: string;
    prsFill?: string;
  };
  hackathons: Array<{
    title: string;
    result: string;
    detail: string;
    fill?: string;
  }>;
  skills: SkillLayer[];
  certifications: Array<{ name: string; issuer: string }>;
  suggestedQuestions: string[];
}

export const PORTFOLIO_CONTENT: PortfolioContent = {
  profile: {
    name: "Kushal Sharma",
    location: "Greater Noida, India",
    education: {
      degree: "B.Tech CSE",
      years: "2023–2027",
      institution: "GL Bajaj Institute of Technology & Management",
    },
    pitch: "Final-year CS student. Ships agents and backends that survive real users.",
    availability: "Available to join immediately (no notice period).",
    email: "kushalsharm4345@gmail.com",
    links: {
      github: "https://github.com/kushal4345",
      linkedin: "https://www.linkedin.com/in/kushal-sharma-67378a279",
      leetcode: "https://leetcode.com/u/kushalsharma4350",
      resumePdf: "/Kushal_Sharma_Resume.pdf",
    },
    headlineMetrics: [
      {
        label: "Hackathon Wins",
        value: "3 Wins",
        detail: "1st of 700+ at Hack O'Clock",
      },
      {
        label: "Hack O'Clock",
        value: "1st / 700+",
        detail: "Judged by panel incl. Microsoft employee",
      },
      {
        label: "NIT Kurukshetra",
        value: "Top 8 / 500+",
        detail: "Finalist at NIT Kurukshetra Hackathon",
      },
      {
        label: "Internship Scale",
        value: "5,000+",
        detail: "Students served on Paramount portal",
      },
      {
        label: "Live Concurrency",
        value: "100+ users",
        detail: "Concurrent students on NERV screening",
      },
      {
        label: "Competitive Coding",
        value: "1800+ LC",
        detail: "750+ problems across LC, CF, GFG, CodeChef",
      },
    ],
  },

  nodes: [
    {
      id: "identity",
      code: "SYS.00",
      label: "Identity",
      kind: "core",
      size: "sm",
      metricBadge: "B.Tech CSE '27",
      logLine: "[00:00] identity_boot → ok 18ms (Greater Noida, IN)",
      latencyMs: 18,
      position: { x: 10, y: 50 },
    },
    {
      id: "nerv",
      code: "AGT.01",
      label: "NERV",
      kind: "project",
      size: "lg",
      metricBadge: "100+ concurrent",
      logLine: "[00:01] resume_analyzer → ok 212ms (NERV: 100+ live)",
      latencyMs: 212,
      position: { x: 31, y: 20 },
    },
    {
      id: "autops",
      code: "AGT.02",
      label: "Autops",
      kind: "project",
      size: "md",
      metricBadge: "Docker sandbox",
      logLine: "[00:05] fix_agent → ok 340ms ([AI-AGENT] branch)",
      latencyMs: 340,
      position: { x: 31, y: 50 },
    },
    {
      id: "docpilot",
      code: "AGT.03",
      label: "DocPilot AI",
      kind: "project",
      size: "md",
      metricBadge: "FAISS RAG",
      logLine: "[00:06] faiss_retriever → ok 84ms (grounded citations)",
      latencyMs: 84,
      position: { x: 31, y: 80 },
    },
    {
      id: "hackathons",
      code: "WIN.03",
      label: "Hackathons",
      kind: "meta",
      size: "lg",
      metricBadge: "1st / 700+ teams",
      logLine: "[00:07] rank_verify → ok 41ms (3 wins · Top 8 / 500+ NIT KKR)",
      latencyMs: 41,
      position: { x: 55, y: 20 },
    },
    {
      id: "paramount",
      code: "PRD.01",
      label: "Paramount",
      kind: "experience",
      size: "md",
      metricBadge: "5,000+ students",
      logLine: "[00:08] portal_sync → ok 129ms (5,000+ student records)",
      latencyMs: 129,
      position: { x: 55, y: 50 },
    },
    {
      id: "opensource",
      code: "OSS.01",
      label: "Open Source",
      kind: "meta",
      size: "sm",
      metricBadge: "Express / AsyncAPI",
      logLine: "[00:09] oss_registry → ok 64ms (Express.js, AsyncAPI, MLSA)",
      latencyMs: 64,
      position: { x: 55, y: 80 },
    },
    {
      id: "skills",
      code: "DEP.06",
      label: "Skills",
      kind: "core",
      size: "sm",
      metricBadge: "6 layers",
      logLine: "[00:10] dep_graph_resolve → ok 53ms (Java/Python/JS · LangGraph)",
      latencyMs: 53,
      position: { x: 76, y: 50 },
    },
    {
      id: "contact",
      code: "OUT.99",
      label: "Contact",
      kind: "core",
      size: "sm",
      metricBadge: "Direct email",
      logLine: "[00:11] dispatch_ready → ok 12ms (1800+ LC · 750+ solved)",
      latencyMs: 12,
      position: { x: 91, y: 50 },
    },
  ],

  edges: [
    { from: "identity", to: "nerv", order: 1 },
    { from: "identity", to: "autops", order: 2 },
    { from: "identity", to: "docpilot", order: 3 },
    { from: "nerv", to: "hackathons", order: 4 },
    { from: "nerv", to: "paramount", order: 4 },
    { from: "autops", to: "paramount", order: 5 },
    { from: "autops", to: "opensource", order: 5 },
    { from: "docpilot", to: "opensource", order: 6 },
    { from: "hackathons", to: "skills", order: 7 },
    { from: "paramount", to: "skills", order: 7 },
    { from: "opensource", to: "skills", order: 7 },
    { from: "skills", to: "contact", order: 8 },
  ],

  caseFiles: {
    nerv: {
      id: "nerv",
      title: "NERV — AI Mock Interview Platform",
      subtitle: "Multi-agent voice interview system for live college placement screening",
      stack: ["Next.js", "FastAPI", "PostgreSQL", "Redis", "LangGraph"],
      screenshots: [
        {
          src: "/projects/nerv/n1.png",
          label: "Landing",
          caption:
            "NERV hero landing page — AI-powered mock interview sessions built for live placement screening.",
        },
        {
          src: "/projects/nerv/n2.png",
          label: "Training Room",
          caption:
            "Interactive voice tutor workspace with live avatar state, resume knowledge map, focus areas, quick prompts, and scored quizzes.",
        },
      ],
      problem:
        "College placement screening needed to evaluate 100+ students concurrently with adaptive follow-up questions instead of static forms, while keeping voice interview sessions responsive and storing results reliably.",
      architectureSummary:
        "Next.js client streams voice interview turns to FastAPI. Redis manages fast active session state while a LangGraph agent pipeline runs resume analysis, adaptive question generation, answer evaluation, and feedback synthesis, persisting final transcripts and scores to PostgreSQL.",
      architectureNodes: [
        { id: "client", label: "Next.js Voice UI", role: "Candidate session" },
        { id: "api", label: "FastAPI Gateway", role: "Auth & orchestration" },
        { id: "redis", label: "Redis", role: "Low-latency session state" },
        { id: "lg", label: "LangGraph Agents", role: "Resume → QGen → Eval → Feedback" },
        { id: "pg", label: "PostgreSQL", role: "Durable result storage" },
      ],
      architectureEdges: [
        { from: "client", to: "api", label: "Voice / Turn" },
        { from: "api", to: "redis", label: "Session R/W" },
        { from: "api", to: "lg", label: "Agent Graph" },
        { from: "lg", to: "pg", label: "Final Report" },
      ],
      hardDecision:
        "Split active interview state into Redis instead of writing every intermediate LangGraph turn to PostgreSQL, keeping live turn latency predictable when 100+ students hit the platform simultaneously.",
      result:
        "100+ concurrent students screened during real college placement assessments; won 1st place among 700+ teams at Hack O'Clock (judged by a panel that included a Microsoft employee).",
    },

    autops: {
      id: "autops",
      title: "Autops — Autonomous AI DevOps Agent",
      subtitle: "Sandboxed CI/CD failure diagnosis and automated branch-level repair",
      stack: ["Node.js", "Express.js", "Redis", "BullMQ", "Docker", "LangGraph"],
      screenshots: [
        {
          src: "/projects/autops/p1.png",
          label: "Landing",
          caption:
            "Autonomous DevOps agent entry point taking GitHub repositories from CI failure to a verified pull request.",
        },
        {
          src: "/projects/autops/p2.png",
          label: "Workbench",
          caption:
            "Connected Repositories dashboard with branch switching and one-click CI diagnostic analysis.",
        },
        {
          src: "/projects/autops/p3.png",
          label: "OSS Studio",
          caption:
            "Open Source Studio targeting upstream issues (e.g. makeplane/plane) for automated branch, PR, and comment workflows.",
        },
        {
          src: "/projects/autops/p4.png",
          label: "Pipeline",
          caption:
            "Live stage tracker: QUEUED → CLONING → SETUP → BASELINE → SOLVING → PR & COMMENT → CI WATCH → DONE.",
        },
        {
          src: "/projects/autops/c5.png",
          label: "Sandbox Logs",
          caption:
            "Real-time Docker sandbox execution stream running monorepo lint, typecheck, and solver checks on issue #10982.",
        },
      ],
      problem:
        "Diagnosing failing CI/CD runs across repositories is repetitive and slow, but letting an LLM edit code and run tests directly on a host machine is unsafe and blocks concurrent jobs.",
      architectureSummary:
        "Express.js ingests repo/CI triggers and enqueues jobs into Redis + BullMQ. Workers spin up isolated Docker containers per run to clone the repo, execute tests, and run a LangGraph feedback loop that edits code, creates [AI-AGENT] commits on separate branches, pushes to GitHub, and monitors CI/CD results.",
      architectureNodes: [
        { id: "trigger", label: "Express API", role: "Repo & CI webhook" },
        { id: "queue", label: "Redis + BullMQ", role: "Concurrent job queue" },
        { id: "docker", label: "Docker Sandbox", role: "Isolated clone & test" },
        { id: "agent", label: "LangGraph Loop", role: "Diagnose → Patch → Verify" },
        { id: "gh", label: "GitHub Branch", role: "[AI-AGENT] commit + CI watch" },
      ],
      architectureEdges: [
        { from: "trigger", to: "queue", label: "Enqueue" },
        { from: "queue", to: "docker", label: "Worker" },
        { from: "docker", to: "agent", label: "Test Logs" },
        { from: "agent", to: "gh", label: "Push Fix" },
      ],
      hardDecision:
        "Enforced per-run Docker container isolation and separate [AI-AGENT] branches instead of running fixes in shared worker directories or pushing to main—trading container startup overhead for blast-radius containment.",
      result:
        "Scales concurrent repository analysis across async BullMQ workers with every AI-generated patch validated inside Docker before committing.",
    },

    docpilot: {
      id: "docpilot",
      title: "DocPilot AI — PDF Learning Assistant",
      subtitle: "Multi-PDF semantic search and citation-grounded Q&A",
      stack: ["Python", "LangChain", "LangGraph", "FAISS", "React.js", "FastAPI"],
      screenshots: [
        {
          src: "/projects/docpilot/c1.png",
          label: "Workspace",
          caption:
            "DocChat.ai workspace landing and login with verified inline citations, summaries, and isolated sessions.",
        },
        {
          src: "/projects/docpilot/c2.png",
          label: "Chat UI",
          caption:
            "Multi-document Q&A interface with clickable source citations, voice input, image paste, web toggle, and MCP support.",
        },
        {
          src: "/projects/docpilot/c3.png",
          label: "MCP Hub",
          caption:
            "Universal MCP Server Hub connecting GitHub repositories with tools for repo overview, file listing, reading, and code search.",
        },
        {
          src: "/projects/docpilot/c4.png",
          label: "Summaries",
          caption:
            "Structured summary generator supporting Executive Brief, Detailed Walkthrough, and Topic Summary modes with length controls.",
        },
      ],
      problem:
        "Students and engineers querying dense multi-PDF material with plain LLMs get ungrounded summaries and hallucinations without knowing which document or page backed the claim.",
      architectureSummary:
        "React.js uploads multiple PDFs to a FastAPI backend. LangChain chunks and embeds documents into a FAISS vector index; LangGraph orchestrates retrieval, document summarization, and grounded chat responses with source references.",
      architectureNodes: [
        { id: "ui", label: "React.js UI", role: "Multi-PDF upload & chat" },
        { id: "api", label: "FastAPI", role: "Ingestion & query API" },
        { id: "faiss", label: "FAISS Index", role: "Semantic vector search" },
        { id: "rag", label: "LangChain + LangGraph", role: "Summary & cited Q&A" },
      ],
      architectureEdges: [
        { from: "ui", to: "api", label: "PDFs / Query" },
        { from: "api", to: "faiss", label: "Top-K Search" },
        { from: "faiss", to: "rag", label: "Chunks + Refs" },
        { from: "rag", to: "ui", label: "Cited Answer" },
      ],
      hardDecision:
        "Paired local FAISS vector indexing with strict source-reference extraction rather than relying on unindexed long-context prompts, keeping retrieval fast and verifiable.",
      result:
        "Delivers multi-PDF vector search, document summaries, and chat responses with explicit source references to reduce hallucination.",
    },

    paramount: {
      id: "paramount",
      title: "Paramount Merchant Navy Pvt. Ltd.",
      subtitle: "Full Stack Developer Intern — Official Website & Student Operations Portal",
      period: "Jan 2026 – Mar 2026",
      stack: ["Full-Stack Web", "Admin Portal", "Production Deployment"],
      problem:
        "Student data and day-to-day operations for 5,000+ students were handled manually across fragmented workflows without a unified, fast web portal.",
      architectureSummary:
        "Designed and shipped the company's official public website alongside a unified web-based management portal for staff to administer student records and operations from one interface.",
      architectureNodes: [
        { id: "pub", label: "Official Website", role: "Public presence" },
        { id: "portal", label: "Admin Portal", role: "Single-pane staff ops" },
        { id: "data", label: "Student Operations", role: "5,000+ digitized records" },
      ],
      architectureEdges: [
        { from: "pub", to: "portal", label: "Unified Platform" },
        { from: "portal", to: "data", label: "Manage 5,000+" },
      ],
      hardDecision:
        "Consolidated staff workflows into a single operational interface built directly around stakeholder requirements from day one through deployment, prioritizing speed and reliability under 5,000+ student load.",
      result:
        "Digitized student data and operations for 5,000+ students and reduced manual administrative work across staff.",
    },
  },

  openSource: {
    summary:
      "Active open-source contributor and community builder focused on backend JavaScript ecosystems and event-driven API tooling.",
    orgs: ["Express.js", "AsyncAPI"],
    contributions: [
      {
        org: "Express.js",
        focus: "Documentation & Developer Guides",
        detail:
          "Contributed to Express.js documentation, improving clarity on routing, middleware behavior, and practical examples for backend developers.",
      },
      {
        org: "AsyncAPI",
        focus: "Event-Driven API Specs & Tooling",
        detail:
          "Contributed to AsyncAPI specifications, tooling, and community documentation supporting asynchronous, message-driven architectures.",
      },
    ],
    ambassador: "Microsoft Learn Student Ambassador",
    ambassadorDetail:
      "Mentoring student developers, hosting technical sessions on cloud, AI agents, and backend engineering, and building campus developer communities.",
  },

  hackathons: [
    {
      title: "Hack O'Clock",
      result: "1st Place among 700+ teams",
      detail:
        "Won with NERV (AI Mock Interview Platform). Judged by a panel that included a Microsoft employee.",
    },
    {
      title: "NIT Kurukshetra Hackathon",
      result: "Top 8 of 500+ teams (Finalist)",
      detail: "Reached the final round among 500+ competing teams.",
    },
    {
      title: "3 Total Hackathon Wins",
      result: "3 hackathon wins",
      detail: "Includes 1st place among 700+ teams at Hack O'Clock plus 2 additional wins.",
    },
  ],

  skills: [
    {
      layer: "Languages",
      items: [
        { name: "Java" },
        { name: "Python" },
        { name: "JavaScript" },
        { name: "SQL" },
      ],
    },
    {
      layer: "Core CS",
      items: [
        { name: "DSA", dependsOn: ["Java", "Python"] },
        { name: "OOP", dependsOn: ["Java", "Python"] },
        { name: "OS" },
        { name: "DBMS", dependsOn: ["SQL"] },
        { name: "Computer Networks" },
      ],
    },
    {
      layer: "Backend",
      items: [
        { name: "Node.js", dependsOn: ["JavaScript"] },
        { name: "Express.js", dependsOn: ["Node.js"] },
        { name: "FastAPI", dependsOn: ["Python"] },
        { name: "REST APIs", dependsOn: ["Express.js", "FastAPI"] },
        { name: "PostgreSQL", dependsOn: ["DBMS", "SQL"] },
        { name: "MongoDB", dependsOn: ["DBMS"] },
        { name: "Redis", dependsOn: ["OS"] },
        { name: "BullMQ", dependsOn: ["Redis", "Node.js"] },
        { name: "System Design", dependsOn: ["OS", "DBMS", "Computer Networks"] },
      ],
    },
    {
      layer: "AI/ML",
      items: [
        { name: "Prompt Engineering", dependsOn: ["Python"] },
        { name: "Semantic Search", dependsOn: ["Python"] },
        { name: "FAISS", dependsOn: ["Semantic Search"] },
        { name: "RAG", dependsOn: ["FAISS", "Prompt Engineering"] },
        { name: "LangChain", dependsOn: ["RAG"] },
        { name: "LangGraph", dependsOn: ["LangChain"] },
        { name: "AI Agents", dependsOn: ["LangGraph", "System Design"] },
      ],
    },
    {
      layer: "Frontend",
      items: [
        { name: "React.js", dependsOn: ["JavaScript"] },
        { name: "Next.js", dependsOn: ["React.js"] },
        { name: "Tailwind CSS", dependsOn: ["React.js"] },
      ],
    },
    {
      layer: "DevOps",
      items: [
        { name: "Git/GitHub" },
        { name: "Docker", dependsOn: ["OS"] },
        { name: "CI/CD", dependsOn: ["Git/GitHub", "Docker"] },
        { name: "AWS", dependsOn: ["Docker", "Computer Networks"] },
      ],
    },
  ],

  certifications: [
    { name: "Agentic AI", issuer: "Simplilearn" },
    { name: "Generative AI", issuer: "Google Cloud Skills Boost" },
    { name: "Java", issuer: "Infosys" },
  ],

  suggestedQuestions: [
    "How did Autops sandbox AI-generated fixes?",
    "What broke in NERV during live placement screening?",
    "What did Kushal build at Paramount Merchant Navy?",
    "What are Kushal's hackathon wins and LeetCode stats?",
  ],
};
