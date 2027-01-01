import type { Metadata } from "next";
import Link from "next/link";
import { PORTFOLIO_CONTENT, ProjectCaseFile } from "@/data/content";
import { ThemeToggleButton } from "@/components/ThemeToggleButton";
import { ReadableSoundBar } from "@/components/ReadableSoundBar";
import { ProjectGallery } from "@/components/ProjectGallery";

export const metadata: Metadata = {
  title: "Kushal Sharma — Readable Brief | Backend & AI Engineer",
  description:
    "Linear incident-brief portfolio for Kushal Sharma: NERV, Autops, DocPilot AI, Paramount Merchant Navy internship, Hackathons, Open Source, and Skills.",
};

function CaseFileSection({ project }: { project: ProjectCaseFile }) {
  return (
    <article className="border border-[var(--border-strong)] bg-[var(--surface)] p-5 md:p-6">
      <div className="flex flex-col gap-3 border-b border-[var(--border)] pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="font-human text-2xl italic leading-tight text-[var(--text)]">
            {project.title}
          </h3>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            {project.subtitle}
            {project.period ? ` · ${project.period}` : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5 sm:max-w-xs sm:justify-end">
          {project.stack.map((tech) => (
            <span
              key={tech}
              className="border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 text-[10px] text-[var(--text)]"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-4 space-y-4">
        {project.screenshots && project.screenshots.length > 0 && (
          <div className="pb-1">
            <h4 className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-[var(--amber)]">
              Interface Captures ({project.screenshots.length})
            </h4>
            <ProjectGallery
              projectTitle={project.title}
              screenshots={project.screenshots}
            />
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <h4 className="text-[10px] font-semibold uppercase tracking-widest text-[var(--amber)]">
              Problem
            </h4>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text)]">
              {project.problem}
            </p>
          </div>

          <div>
            <h4 className="text-[10px] font-semibold uppercase tracking-widest text-[var(--amber)]">
              The Hard Decision &amp; Why
            </h4>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text)]">
              {project.hardDecision}
            </p>
          </div>
        </div>

        <div className="border border-[var(--border)] bg-[var(--bg)] p-3.5">
          <h4 className="text-[10px] font-semibold uppercase tracking-widest text-[var(--amber)]">
            Architecture
          </h4>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
            {project.architectureSummary}
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[10px] text-[var(--text)]">
            {project.architectureNodes.map((n, i) => (
              <span key={n.id} className="inline-flex items-center gap-1.5">
                <span className="border border-[var(--border-strong)] bg-[var(--surface)] px-2 py-0.5">
                  {n.label}
                </span>
                {i < project.architectureNodes.length - 1 && (
                  <span className="text-[var(--amber)]" aria-hidden="true">
                    →
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>

        {project.whatBroke && (
          <div className="border-l-2 border-[#FF4B2B] bg-[var(--alert-dim)]/35 py-2 pl-3 pr-2">
            <h4 className="text-[10px] font-semibold uppercase tracking-widest text-[#FF4B2B]">
              What Broke / Trade-offs
            </h4>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text)]">
              {project.whatBroke}
            </p>
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-col justify-between gap-3 border-t border-[var(--border)] pt-3.5 sm:flex-row sm:items-center">
        <p className="text-xs font-medium leading-relaxed text-[var(--text)]">
          <span className="mr-2 text-[10px] font-semibold uppercase tracking-widest text-[var(--amber)]">
            Result:
          </span>
          {project.result}
        </p>

        {(project.liveUrl || project.repoUrl) && (
          <div className="flex shrink-0 flex-wrap gap-3 text-[11px]">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="text-[var(--amber)] underline"
              >
                Live Demo ↗
              </a>
            )}
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="text-[var(--amber)] underline"
              >
                GitHub Repo ↗
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

export default function ReadablePage() {
  const {
    profile,
    caseFiles,
    hackathons,
    openSource,
    skills,
    certifications,
  } = PORTFOLIO_CONTENT;

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-[var(--surface)]/95 px-4 py-3 backdrop-blur-sm md:px-6">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="border border-[var(--amber)] bg-[var(--amber-dim)] px-3 py-1 text-xs font-medium text-[var(--amber)] transition-colors hover:bg-[var(--amber)] hover:text-[#0B0B0A]"
          >
            ← Back to Control Room Graph
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <ReadableSoundBar />
            <ThemeToggleButton />
            <a
              href={profile.links.resumePdf}
              download
              className="border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-1 text-[11px] font-medium text-[var(--text)] hover:border-[var(--amber)] hover:text-[var(--amber)]"
            >
              Download Resume.pdf ↓
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-10 px-4 py-8 md:px-6">
        {/* Identity Hero */}
        <section className="border-b border-[var(--border)] pb-6">
          <div className="text-[10px] uppercase tracking-widest text-[var(--amber)]">
            READABLE BRIEF // {profile.location}
          </div>
          <h1 className="mt-1 font-human text-4xl italic text-[var(--text)] sm:text-5xl">
            {profile.name}
          </h1>
          <p className="mt-2 text-xs text-[var(--text-muted)]">
            {profile.education.degree} ({profile.education.years}) ·{" "}
            {profile.education.institution} ·{" "}
            <span className="font-medium text-[var(--amber)]">
              {profile.availability}
            </span>
          </p>
          <p className="mt-3 font-human text-2xl italic text-[var(--text)] [text-wrap:balance]">
            &ldquo;{profile.pitch}&rdquo;
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
            <a
              href={`mailto:${profile.email}`}
              className="font-semibold text-[var(--amber)] underline underline-offset-4"
            >
              {profile.email}
            </a>
            <a
              href={profile.links.github}
              target="_blank"
              rel="noreferrer"
              className="underline decoration-[var(--border-strong)] underline-offset-4 hover:text-[var(--amber)]"
            >
              GitHub ↗
            </a>
            <a
              href={profile.links.linkedin}
              target="_blank"
              rel="noreferrer"
              className="underline decoration-[var(--border-strong)] underline-offset-4 hover:text-[var(--amber)]"
            >
              LinkedIn ↗
            </a>
            <a
              href={profile.links.leetcode}
              target="_blank"
              rel="noreferrer"
              className="underline decoration-[var(--border-strong)] underline-offset-4 hover:text-[var(--amber)]"
            >
              LeetCode (1800+) ↗
            </a>
          </div>
        </section>

        {/* Headline Numbers */}
        <section aria-labelledby="metrics-heading">
          <h2
            id="metrics-heading"
            className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-[var(--amber)]"
          >
            01 // HEADLINE NUMBERS
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {profile.headlineMetrics.map((m) => (
              <div
                key={m.label}
                className="border border-[var(--border)] bg-[var(--surface)] p-4"
              >
                <div className="text-lg font-semibold text-[var(--amber)]">
                  {m.value}
                </div>
                <div className="text-xs font-medium text-[var(--text)]">
                  {m.label}
                </div>
                <div className="mt-1 text-[11px] leading-relaxed text-[var(--text-muted)]">
                  {m.detail}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Experience */}
        <section aria-labelledby="exp-heading" className="space-y-4">
          <h2
            id="exp-heading"
            className="text-[11px] font-semibold uppercase tracking-widest text-[var(--amber)]"
          >
            02 // EXPERIENCE
          </h2>
          <CaseFileSection project={caseFiles.intelgrader} />
          <CaseFileSection project={caseFiles.paramount} />
        </section>

        {/* Projects */}
        <section aria-labelledby="projects-heading" className="space-y-4">
          <h2
            id="projects-heading"
            className="text-[11px] font-semibold uppercase tracking-widest text-[var(--amber)]"
          >
            03 // PROJECTS
          </h2>
          <CaseFileSection project={caseFiles.nerv} />
          <CaseFileSection project={caseFiles.autops} />
          <CaseFileSection project={caseFiles.docpilot} />
        </section>

        {/* Hackathons & Open Source */}
        <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="flex flex-col">
            <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-[var(--amber)]">
              04 // HACKATHONS
            </h2>
            <div className="flex-1 space-y-3">
              {hackathons.map((h) => (
                <div
                  key={h.title}
                  className="border border-[var(--border)] bg-[var(--surface)] p-4"
                >
                  <div className="text-[10px] font-semibold uppercase tracking-widest text-[var(--amber)]">
                    {h.result}
                  </div>
                  <div className="mt-1 text-xs font-semibold text-[var(--text)]">
                    {h.title}
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-muted)]">
                    {h.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col">
            <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-[var(--amber)]">
              05 // OPEN SOURCE &amp; CERTIFICATIONS
            </h2>
            <div className="flex-1 space-y-4 border border-[var(--border)] bg-[var(--surface)] p-4 text-xs">
              <p className="leading-relaxed">{openSource.summary}</p>
              <div className="space-y-2.5">
                {openSource.contributions.map((c) => (
                  <div
                    key={c.org}
                    className="border border-[var(--border)] bg-[var(--bg)] p-3"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-semibold text-[var(--amber)]">
                        {c.org}
                      </span>
                      <span className="text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
                        {c.focus}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-muted)]">
                      {c.detail}
                    </p>
                  </div>
                ))}
                <div className="border border-[var(--border)] bg-[var(--bg)] p-3">
                  <span className="font-semibold text-[var(--amber)]">
                    Community:
                  </span>{" "}
                  <span className="font-medium">{openSource.ambassador}</span>
                  <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-muted)]">
                    {openSource.ambassadorDetail}
                  </p>
                </div>
              </div>

              <div className="border-t border-[var(--border)] pt-3">
                <div className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-[var(--text-muted)]">
                  Certifications
                </div>
                <ul className="space-y-1.5 text-[11px]">
                  {certifications.map((c) => (
                    <li key={c.name}>
                      › <strong>{c.name}</strong> — {c.issuer}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Skills Dependency Layers */}
        <section aria-labelledby="skills-heading">
          <h2
            id="skills-heading"
            className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-[var(--amber)]"
          >
            06 // SKILLS (DEPENDENCY LAYERS)
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {skills.map((layer) => (
              <div
                key={layer.layer}
                className="border border-[var(--border)] bg-[var(--surface)] p-4"
              >
                <div className="mb-2.5 text-[10px] font-semibold uppercase tracking-widest text-[var(--amber)]">
                  {layer.layer}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {layer.items.map((item) => (
                    <span
                      key={item.name}
                      className="border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 text-[11px] text-[var(--text)]"
                    >
                      {item.name}
                      {item.dependsOn && item.dependsOn.length > 0 && (
                        <span className="ml-1 text-[9px] text-[var(--text-muted)]">
                          ← {item.dependsOn.join("+")}
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
