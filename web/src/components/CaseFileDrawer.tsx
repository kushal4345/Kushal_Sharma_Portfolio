"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { NodeId, PORTFOLIO_CONTENT, ProjectCaseFile } from "@/data/content";
import { ArchitectureDiagram } from "./ArchitectureDiagram";
import { SkillsDependencyGraph } from "./SkillsDependencyGraph";
import { ProjectGallery } from "./ProjectGallery";
import { sound } from "@/lib/sound";

interface CaseFileDrawerProps {
  nodeId: NodeId | null;
  onClose: () => void;
  onSelectNode: (id: NodeId) => void;
}

function isPlaceholderUrl(value: string): boolean {
  return value.startsWith("[FILL:");
}

function ProjectBody({ caseFile }: { caseFile: ProjectCaseFile }) {
  return (
    <div className="space-y-5">
      {/* Stack */}
      <div className="flex flex-wrap gap-1.5">
        {caseFile.stack.map((tech) => (
          <span
            key={tech}
            className="border border-[var(--border-strong)] bg-[var(--bg)] px-2 py-0.5 text-[11px] text-[var(--text)]"
          >
            {tech}
          </span>
        ))}
      </div>

      {/* Product Interface Gallery */}
      {caseFile.screenshots && caseFile.screenshots.length > 0 && (
        <section>
          <h3 className="mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-[var(--amber)]">
            00 // INTERFACE ({caseFile.screenshots.length} CAPTURES)
          </h3>
          <ProjectGallery
            projectTitle={caseFile.title}
            screenshots={caseFile.screenshots}
            compact
          />
        </section>
      )}

      {/* 1. Problem */}
      <section>
        <h3 className="mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-[var(--amber)]">
          01 // PROBLEM
        </h3>
        <p className="text-xs leading-relaxed text-[var(--text)]">
          {caseFile.problem}
        </p>
      </section>

      {/* 2. Architecture */}
      <section>
        <h3 className="mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-[var(--amber)]">
          02 // ARCHITECTURE
        </h3>
        <ArchitectureDiagram
          nodes={caseFile.architectureNodes}
          edges={caseFile.architectureEdges}
        />
        <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">
          {caseFile.architectureSummary}
        </p>
      </section>

      {/* 3. The Hard Decision & Why */}
      <section>
        <h3 className="mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-[var(--amber)]">
          03 // THE HARD DECISION &amp; WHY
        </h3>
        <p className="text-xs leading-relaxed text-[var(--text)]">
          {caseFile.hardDecision}
        </p>
      </section>

      {/* 4. What Broke / Trade-offs */}
      {caseFile.whatBroke && (
        <section className="border-l-2 border-[#FF4B2B] bg-[var(--alert-dim)]/40 py-2 pl-3 pr-2">
          <h3 className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-[#FF4B2B]">
            04 // WHAT BROKE / TRADE-OFFS
          </h3>
          <p className="text-xs leading-relaxed text-[var(--text)]">
            {caseFile.whatBroke}
          </p>
        </section>
      )}

      {/* 5. Result */}
      <section>
        <h3 className="mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-[var(--amber)]">
          {caseFile.whatBroke ? "05" : "04"} // RESULT
        </h3>
        <p className="border border-[var(--border-strong)] bg-[var(--bg)] p-3 text-xs font-medium leading-relaxed text-[var(--text)]">
          {caseFile.result}
        </p>
      </section>

      {/* 6. Live Demo & Repo Links */}
      {(caseFile.liveUrl || caseFile.repoUrl) && (
        <section className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2">
          {caseFile.liveUrl && !isPlaceholderUrl(caseFile.liveUrl) && (
            <div className="border border-[var(--border)] bg-[var(--bg)] p-2.5">
              <div className="text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
                Live Demo
              </div>
              <a
                href={caseFile.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-block text-xs text-[var(--amber)] underline"
              >
                Open Live Demo ↗
              </a>
            </div>
          )}

          {caseFile.repoUrl && !isPlaceholderUrl(caseFile.repoUrl) && (
            <div className="border border-[var(--border)] bg-[var(--bg)] p-2.5">
              <div className="text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
                Repository
              </div>
              <a
                href={caseFile.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-block text-xs text-[var(--amber)] underline"
              >
                View GitHub Repo ↗
              </a>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export function CaseFileDrawer({
  nodeId,
  onClose,
  onSelectNode,
}: CaseFileDrawerProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && nodeId) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [nodeId, onClose]);

  const nodeMeta = nodeId
    ? PORTFOLIO_CONTENT.nodes.find((n) => n.id === nodeId)
    : null;

  const copyEmail = () => {
    navigator.clipboard.writeText(PORTFOLIO_CONTENT.profile.email).catch(() => {});
    sound.playKaChunk();
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 1800);
  };

  return (
    <AnimatePresence>
      {nodeId && nodeMeta && (
        <>
          {/* Backdrop */}
          <motion.div
            key="drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px]"
            aria-hidden="true"
          />

          {/* Slide-over Case File */}
          <motion.aside
            key="drawer-panel"
            role="dialog"
            aria-modal="true"
            aria-label={`Case file: ${nodeMeta.label}`}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 320 }}
            className="fixed top-0 right-0 bottom-0 z-50 flex w-full max-w-2xl flex-col border-l border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text)] shadow-2xl"
          >
            {/* Drawer Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[var(--border)] bg-[var(--bg)] px-5 py-4">
              <div>
                <div className="text-[10px] uppercase tracking-widest text-[var(--amber)]">
                  CASE FILE // {nodeMeta.code} · {nodeMeta.metricBadge}
                </div>
                <h2 className="mt-1 font-human text-2xl italic text-[var(--text)] sm:text-3xl">
                  {nodeId === "paramount"
                    ? "Experience"
                    : nodeId === "nerv" ||
                      nodeId === "autops" ||
                      nodeId === "docpilot"
                    ? PORTFOLIO_CONTENT.caseFiles[nodeId].title
                    : nodeMeta.label}
                </h2>
                {nodeId === "paramount" ? (
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                    Software engineering internships · IntelGrader &amp; Paramount Merchant Navy
                  </p>
                ) : (
                  (nodeId === "nerv" ||
                    nodeId === "autops" ||
                    nodeId === "docpilot") && (
                    <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                      {PORTFOLIO_CONTENT.caseFiles[nodeId].subtitle}
                      {PORTFOLIO_CONTENT.caseFiles[nodeId].period
                        ? ` · ${PORTFOLIO_CONTENT.caseFiles[nodeId].period}`
                        : ""}
                    </p>
                  )
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  sound.playClosePop();
                  onClose();
                }}
                className="shrink-0 cursor-pointer border border-[var(--border-strong)] bg-[var(--surface)] px-2.5 py-1 text-[11px] text-[var(--text)] hover:border-[var(--amber)] hover:text-[var(--amber)]"
              >
                ESC / CLOSE
              </button>
            </div>

            {/* Drawer Content */}
            <div
              onScroll={(e) => {
                const el = e.currentTarget;
                const max = Math.max(1, el.scrollHeight - el.clientHeight);
                sound.playScrollTick(el.scrollTop / max);
              }}
              className="flex-1 overflow-y-auto px-5 py-5"
            >
              {(nodeId === "nerv" ||
                nodeId === "autops" ||
                nodeId === "docpilot") && (
                <ProjectBody caseFile={PORTFOLIO_CONTENT.caseFiles[nodeId]} />
              )}

              {nodeId === "paramount" && (
                <div className="space-y-8">
                  <div className="space-y-3">
                    <div className="border-b border-[var(--border)] pb-2">
                      <div className="text-[10px] uppercase tracking-widest text-[var(--amber)]">
                        {PORTFOLIO_CONTENT.caseFiles.intelgrader.period}
                      </div>
                      <h3 className="font-human text-2xl italic text-[var(--text)]">
                        {PORTFOLIO_CONTENT.caseFiles.intelgrader.title}
                      </h3>
                      <p className="text-xs text-[var(--text-muted)]">
                        {PORTFOLIO_CONTENT.caseFiles.intelgrader.subtitle}
                      </p>
                    </div>
                    <ProjectBody caseFile={PORTFOLIO_CONTENT.caseFiles.intelgrader} />
                  </div>

                  <div className="space-y-3 border-t-2 border-[var(--border-strong)] pt-6">
                    <div className="border-b border-[var(--border)] pb-2">
                      <div className="text-[10px] uppercase tracking-widest text-[var(--amber)]">
                        {PORTFOLIO_CONTENT.caseFiles.paramount.period}
                      </div>
                      <h3 className="font-human text-2xl italic text-[var(--text)]">
                        {PORTFOLIO_CONTENT.caseFiles.paramount.title}
                      </h3>
                      <p className="text-xs text-[var(--text-muted)]">
                        {PORTFOLIO_CONTENT.caseFiles.paramount.subtitle}
                      </p>
                    </div>
                    <ProjectBody caseFile={PORTFOLIO_CONTENT.caseFiles.paramount} />
                  </div>
                </div>
              )}

              {nodeId === "identity" && (
                <div className="space-y-5">
                  <p className="font-human text-2xl italic leading-snug text-[var(--text)]">
                    &ldquo;{PORTFOLIO_CONTENT.profile.pitch}&rdquo;
                  </p>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="border border-[var(--border)] bg-[var(--bg)] p-3">
                      <div className="text-[10px] uppercase tracking-widest text-[var(--amber)]">
                        EDUCATION
                      </div>
                      <div className="mt-1 text-xs font-semibold">
                        {PORTFOLIO_CONTENT.profile.education.degree} (
                        {PORTFOLIO_CONTENT.profile.education.years})
                      </div>
                      <div className="mt-0.5 text-xs text-[var(--text-muted)]">
                        {PORTFOLIO_CONTENT.profile.education.institution}
                      </div>
                    </div>

                    <div className="border border-[var(--border)] bg-[var(--bg)] p-3">
                      <div className="text-[10px] uppercase tracking-widest text-[var(--amber)]">
                        LOCATION &amp; AVAILABILITY
                      </div>
                      <div className="mt-1 text-xs font-semibold">
                        {PORTFOLIO_CONTENT.profile.location}
                      </div>
                      <div className="mt-0.5 text-xs text-[var(--text-muted)]">
                        {PORTFOLIO_CONTENT.profile.availability}
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-[var(--amber)]">
                      HEADLINE METRICS
                    </h3>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {PORTFOLIO_CONTENT.profile.headlineMetrics.map((m) => (
                        <div
                          key={m.label}
                          className="border border-[var(--border)] bg-[var(--bg)] p-2.5"
                        >
                          <div className="text-sm font-semibold text-[var(--amber)]">
                            {m.value}
                          </div>
                          <div className="text-[11px] font-medium text-[var(--text)]">
                            {m.label}
                          </div>
                          <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                            {m.detail}
                          </div>
                          {m.fill && (
                            <div className="mt-1 text-[10px] text-[var(--amber)]">
                              {m.fill}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-[var(--amber)]">
                      CERTIFICATIONS
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {PORTFOLIO_CONTENT.certifications.map((c) => (
                        <div
                          key={c.name}
                          className="border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs"
                        >
                          <span className="font-semibold">{c.name}</span>{" "}
                          <span className="text-[var(--text-muted)]">
                            · {c.issuer}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {nodeId === "hackathons" && (
                <div className="space-y-4">
                  <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                    Competitive engineering under 24–48 hour constraints, validated by industry judges.
                  </p>
                  {PORTFOLIO_CONTENT.hackathons.map((h) => (
                    <div
                      key={h.title}
                      className="border border-[var(--border-strong)] bg-[var(--bg)] p-4"
                    >
                      <div className="text-[10px] uppercase tracking-widest text-[var(--amber)]">
                        {h.result}
                      </div>
                      <h3 className="mt-1 text-sm font-semibold text-[var(--text)]">
                        {h.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                        {h.detail}
                      </p>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => onSelectNode("nerv")}
                    className="cursor-pointer border border-[var(--amber)] bg-[var(--amber-dim)] px-3 py-1.5 text-xs text-[var(--amber)] hover:bg-[var(--amber)] hover:text-[#0B0B0A]"
                  >
                    Inspect winning NERV architecture →
                  </button>
                </div>
              )}

              {nodeId === "opensource" && (
                <div className="space-y-4">
                  <p className="text-xs leading-relaxed text-[var(--text)]">
                    {PORTFOLIO_CONTENT.openSource.summary}
                  </p>
                  <div className="space-y-2.5">
                    {PORTFOLIO_CONTENT.openSource.contributions.map((c) => (
                      <div
                        key={c.org}
                        className="border border-[var(--border-strong)] bg-[var(--bg)] p-3.5"
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className="text-xs font-semibold text-[var(--text)]">
                            › {c.org}
                          </span>
                          <span className="text-[10px] uppercase tracking-widest text-[var(--amber)]">
                            {c.focus}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
                          {c.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="border border-[var(--border)] bg-[var(--bg)] p-3">
                    <div className="text-[10px] uppercase tracking-widest text-[var(--amber)]">
                      COMMUNITY ROLE
                    </div>
                    <div className="mt-1 text-xs font-medium">
                      {PORTFOLIO_CONTENT.openSource.ambassador}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                      {PORTFOLIO_CONTENT.openSource.ambassadorDetail}
                    </p>
                  </div>
                </div>
              )}

              {nodeId === "skills" && <SkillsDependencyGraph />}

              {nodeId === "contact" && (
                <div className="space-y-4">
                  <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                    Direct channels only—no contact form.
                  </p>

                  <div className="border border-[var(--amber)] bg-[var(--bg)] p-4">
                    <div className="text-[10px] uppercase tracking-widest text-[var(--amber)]">
                      EMAIL
                    </div>
                    <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                      <a
                        href={`mailto:${PORTFOLIO_CONTENT.profile.email}`}
                        className="text-sm font-semibold underline"
                      >
                        {PORTFOLIO_CONTENT.profile.email}
                      </a>
                      <button
                        type="button"
                        onClick={copyEmail}
                        className="cursor-pointer border border-[var(--border-strong)] bg-[var(--surface)] px-2.5 py-1 text-[11px] hover:border-[var(--amber)] hover:text-[var(--amber)]"
                      >
                        {copiedEmail ? "Copied ✓" : "Copy email"}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <a
                      href={PORTFOLIO_CONTENT.profile.links.github}
                      target="_blank"
                      rel="noreferrer"
                      className="border border-[var(--border)] bg-[var(--bg)] p-3 text-xs hover:border-[var(--amber)]"
                    >
                      <div className="text-[10px] uppercase text-[var(--text-muted)]">
                        GitHub
                      </div>
                      <div className="mt-0.5 font-medium text-[var(--text)]">
                        github.com/kushal4345 ↗
                      </div>
                    </a>

                    <a
                      href={PORTFOLIO_CONTENT.profile.links.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="border border-[var(--border)] bg-[var(--bg)] p-3 text-xs hover:border-[var(--amber)]"
                    >
                      <div className="text-[10px] uppercase text-[var(--text-muted)]">
                        LinkedIn
                      </div>
                      <div className="mt-0.5 font-medium text-[var(--text)]">
                        kushal-sharma-67378a279 ↗
                      </div>
                    </a>

                    <a
                      href={PORTFOLIO_CONTENT.profile.links.leetcode}
                      target="_blank"
                      rel="noreferrer"
                      className="border border-[var(--border)] bg-[var(--bg)] p-3 text-xs hover:border-[var(--amber)]"
                    >
                      <div className="text-[10px] uppercase text-[var(--text-muted)]">
                        LeetCode (1800+ rating · 750+ solved)
                      </div>
                      <div className="mt-0.5 font-medium text-[var(--text)]">
                        leetcode.com/u/kushalsharma4350 ↗
                      </div>
                    </a>

                    <a
                      href={PORTFOLIO_CONTENT.profile.links.resumePdf}
                      download
                      className="border border-[var(--amber)] bg-[var(--amber-dim)] p-3 text-xs hover:bg-[var(--amber)] hover:text-[#0B0B0A]"
                    >
                      <div className="text-[10px] uppercase">Resume PDF</div>
                      <div className="mt-0.5 font-semibold">
                        Download Kushal_Sharma_Resume.pdf ↓
                      </div>
                    </a>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Node Switcher Footer */}
            <div className="flex flex-wrap items-center gap-1.5 border-t border-[var(--border)] bg-[var(--bg)] px-5 py-3">
              <span className="mr-1 text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
                Jump:
              </span>
              {PORTFOLIO_CONTENT.nodes.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => onSelectNode(n.id)}
                  className={`cursor-pointer border px-2 py-0.5 text-[10px] ${
                    n.id === nodeId
                      ? "border-[var(--amber)] bg-[var(--amber)] text-[#0B0B0A] font-semibold"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--text)]"
                  }`}
                >
                  {n.label}
                </button>
              ))}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
