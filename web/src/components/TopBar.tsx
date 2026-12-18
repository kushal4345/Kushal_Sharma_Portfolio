"use client";

import React from "react";
import Link from "next/link";
import { useTheme } from "./ThemeProvider";
import { PORTFOLIO_CONTENT } from "@/data/content";
import { sound } from "@/lib/sound";

interface TopBarProps {
  runState: "running" | "complete";
  soundEnabled: boolean;
  showSoundHint: boolean;
  recruiterMode: boolean;
  onToggleSound: () => void;
  onToggleRecruiterMode: () => void;
  onReplay: () => void;
  onOpenAsk: () => void;
  onOpenPaletteHint?: () => void;
}

export function TopBar({
  runState,
  soundEnabled,
  showSoundHint,
  recruiterMode,
  onToggleSound,
  onToggleRecruiterMode,
  onReplay,
  onOpenAsk,
  onOpenPaletteHint,
}: TopBarProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="relative z-20 flex flex-wrap items-center justify-between gap-2.5 border-b border-[var(--border)] bg-[var(--surface)]/95 px-4 py-2 backdrop-blur-sm md:px-6">
      {/* Left: System identity & run status */}
      <div className="flex items-center gap-2.5">
        <span
          className={`inline-block h-2 w-2 rounded-full ${
            runState === "running"
              ? "animate-pulse bg-[var(--amber)]"
              : "bg-[var(--amber)]"
          }`}
          aria-hidden="true"
        />
        <span className="text-[11px] font-semibold tracking-wider uppercase text-[var(--text)]">
          CONTROL_ROOM // v1
        </span>
        <span className="hidden border border-[var(--border)] px-1.5 py-0.5 text-[10px] uppercase tracking-widest text-[var(--text-muted)] sm:inline-block">
          {runState === "running" ? "EXEC: RUNNING" : "EXEC: OK (9/9)"}
        </span>
      </div>

      {/* Right: Actions & Affordances */}
      <nav
        aria-label="Primary controls"
        className="flex flex-wrap items-center gap-1.5 text-xs md:gap-2"
      >
        <button
          type="button"
          onClick={() => {
            sound.playAskOpen();
            onOpenAsk();
          }}
          className="border border-[var(--amber)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--amber)] transition-colors hover:bg-[var(--amber)] hover:text-[#0B0B0A] cursor-pointer"
        >
          Ask Kushal
        </button>

        <button
          type="button"
          onClick={() => {
            sound.playMechanicalKey();
            onOpenPaletteHint?.();
          }}
          className="inline-flex items-center gap-1 border border-[var(--border-strong)] bg-[var(--bg)] px-2 py-1 text-[11px] font-medium text-[var(--text)] transition-colors hover:border-[var(--amber)] hover:text-[var(--amber)] cursor-pointer"
          title="Command Palette (Ctrl/Cmd+K)"
        >
          <kbd className="font-mono text-[11px]">⌘K</kbd>
        </button>

        <button
          type="button"
          onClick={() => {
            sound.playReplaySweep();
            onReplay();
          }}
          className="border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[11px] text-[var(--text-muted)] transition-colors hover:border-[var(--amber)] hover:text-[var(--amber)] cursor-pointer"
          title="Replay agent orchestration run"
        >
          ↻ Replay
        </button>

        <button
          type="button"
          onClick={onToggleSound}
          aria-pressed={soundEnabled}
          className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[11px] transition-colors cursor-pointer ${
            soundEnabled
              ? "border-[var(--amber)] bg-[var(--amber-dim)] text-[var(--amber)]"
              : showSoundHint
              ? "animate-pulse border-[var(--amber)]/70 bg-[var(--bg)] text-[var(--amber)]"
              : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] hover:text-[var(--text)]"
          }`}
          title="Toggle synthesized Web Audio sound effects (off by default)"
        >
          <span>{soundEnabled ? "[ sound: on ]" : "[ sound: off ]"}</span>
          {!soundEnabled && showSoundHint && (
            <span className="hidden text-[9px] uppercase tracking-wider opacity-85 lg:inline">
              · sound available
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            sound.playRecruiterChime();
            onToggleRecruiterMode();
          }}
          aria-pressed={recruiterMode}
          className={`border px-2.5 py-1 text-[11px] transition-colors cursor-pointer ${
            recruiterMode
              ? "border-[var(--amber)] bg-[var(--amber)] font-semibold text-[#0B0B0A]"
              : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] hover:border-[var(--amber)] hover:text-[var(--text)]"
          }`}
          title="Collapse to 5 key facts and direct contact links"
        >
          {recruiterMode ? "Recruiter mode: ON" : "Recruiter mode"}
        </button>

        <button
          type="button"
          onClick={() => {
            sound.playThemeToggle(theme === "light");
            toggleTheme();
          }}
          className="border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[11px] text-[var(--text-muted)] transition-colors hover:border-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
          title="Switch between Paper Incident Report (light) and Operations Room (dark)"
        >
          {theme === "light" ? "OPERATIONS ROOM" : "PAPER MODE"}
        </button>

        <a
          href={PORTFOLIO_CONTENT.profile.links.github}
          target="_blank"
          rel="noreferrer"
          onClick={() => sound.playOutboundLink()}
          className="border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[11px] text-[var(--text)] transition-colors hover:border-[var(--amber)] hover:text-[var(--amber)]"
        >
          GitHub ↗
        </a>

        <a
          href={PORTFOLIO_CONTENT.profile.links.resumePdf}
          download="Kushal_Sharma_Resume.pdf"
          onClick={() => sound.playKaChunk()}
          className="border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[11px] text-[var(--text)] transition-colors hover:border-[var(--amber)] hover:text-[var(--amber)]"
        >
          Resume.pdf ↓
        </a>

        <Link
          href="/readable"
          onClick={() => sound.playPageTransition()}
          className="border border-[var(--amber)] bg-[var(--amber-dim)] px-3 py-1 text-[11px] font-medium text-[var(--amber)] transition-colors hover:bg-[var(--amber)] hover:text-[#0B0B0A]"
        >
          Skip to readable version →
        </Link>
      </nav>
    </header>
  );
}
