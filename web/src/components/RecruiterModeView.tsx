"use client";

import React from "react";
import { PORTFOLIO_CONTENT } from "@/data/content";

const CORE_FACTS = [
  { label: "Hackathon Wins", value: "3 wins", detail: "1st of 700+ teams at Hack O'Clock" },
  { label: "Competition Rank", value: "Top 8 / 500+", detail: "Finalist at NIT Kurukshetra Hackathon" },
  { label: "Live Concurrency", value: "100+ concurrent", detail: "Students on NERV during placement screening" },
  { label: "Production Scale", value: "5,000+ students", detail: "Served via Paramount Merchant Navy portal" },
  { label: "DSA & Problem Solving", value: "1800+ LC", detail: "750+ problems across LC, CF, GFG, CodeChef" },
];

export function RecruiterModeView({ onExit }: { onExit: () => void }) {
  const { profile } = PORTFOLIO_CONTENT;

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center gap-6 px-4 py-10 md:px-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[var(--border)] pb-4">
        <div>
          <div className="text-[10px] uppercase tracking-widest text-[var(--amber)]">
            RECRUITER MODE // NO SOUND · NO DISTRACTIONS
          </div>
          <h1 className="mt-1 font-human text-4xl italic text-[var(--text)]">
            {profile.name}
          </h1>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            {profile.education.degree} ({profile.education.years}) · {profile.education.institution} · {profile.location}
          </p>
        </div>
        <button
          type="button"
          onClick={onExit}
          className="cursor-pointer border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-1.5 text-xs hover:border-[var(--amber)] hover:text-[var(--amber)]"
        >
          Exit Recruiter Mode
        </button>
      </div>

      <p className="font-human text-2xl italic text-[var(--text)]">
        &ldquo;{profile.pitch}&rdquo;
      </p>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {CORE_FACTS.map((fact) => (
          <div
            key={fact.label}
            className="border border-[var(--border-strong)] bg-[var(--surface)] p-4"
          >
            <div className="text-xl font-semibold text-[var(--amber)]">
              {fact.value}
            </div>
            <div className="mt-0.5 text-xs font-medium text-[var(--text)]">
              {fact.label}
            </div>
            <div className="mt-1 text-[11px] text-[var(--text-muted)]">
              {fact.detail}
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-3 border-t border-[var(--border)] pt-5 text-xs">
        <a
          href={`mailto:${profile.email}`}
          className="border border-[var(--amber)] bg-[var(--amber)] px-4 py-2 font-semibold text-[#0B0B0A]"
        >
          Email: {profile.email}
        </a>
        <a
          href={profile.links.github}
          target="_blank"
          rel="noreferrer"
          className="border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2 font-medium hover:border-[var(--amber)]"
        >
          GitHub (kushal4345) ↗
        </a>
        <a
          href={profile.links.linkedin}
          target="_blank"
          rel="noreferrer"
          className="border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2 font-medium hover:border-[var(--amber)]"
        >
          LinkedIn ↗
        </a>
        <a
          href={profile.links.resumePdf}
          download
          className="border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2 font-medium hover:border-[var(--amber)]"
        >
          Download Resume.pdf ↓
        </a>
      </div>
    </main>
  );
}
