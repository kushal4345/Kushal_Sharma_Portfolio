"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { NodeId, PORTFOLIO_CONTENT } from "@/data/content";
import { useTheme } from "./ThemeProvider";
import { sound } from "@/lib/sound";

interface CommandItem {
  id: string;
  label: string;
  hint: string;
  keywords: string;
  action: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onSelectNode: (id: NodeId) => void;
  onAskQuestion: (question: string) => void;
  onReplayRun: () => void;
}

export function CommandPalette({
  open,
  onClose,
  onSelectNode,
  onAskQuestion,
  onReplayRun,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();

  const commands = useMemo<CommandItem[]>(() => {
    const nodeCommands: CommandItem[] = PORTFOLIO_CONTENT.nodes.map((node) => ({
      id: `node-${node.id}`,
      label: `Inspect: ${node.label}`,
      hint: `${node.code} · ${node.metricBadge}`,
      keywords: `${node.label} ${node.code} ${node.metricBadge} inspect open project`,
      action: () => {
        onSelectNode(node.id);
        onClose();
      },
    }));

    return [
      {
        id: "explain-autops",
        label: "explain autops",
        hint: "Ask Kushal RAG: How did Autops sandbox AI-generated fixes?",
        keywords: "explain autops sandbox docker rag ask",
        action: () => {
          onClose();
          onAskQuestion("How did Autops sandbox AI-generated fixes?");
        },
      },
      {
        id: "explain-nerv",
        label: "explain nerv",
        hint: "Ask Kushal RAG: What broke in NERV during live placement screening?",
        keywords: "explain nerv concurrent interview rag ask",
        action: () => {
          onClose();
          onAskQuestion("What broke in NERV during live placement screening?");
        },
      },
      ...nodeCommands,
      {
        id: "nav-readable",
        label: "Open Readable Version (/readable)",
        hint: "Linear, fast incident-brief view",
        keywords: "readable linear skip fast",
        action: () => {
          onClose();
          router.push("/readable");
        },
      },
      {
        id: "nav-status",
        label: "Open System Status (/status)",
        hint: "Live uptime, p50/p95 latency, sample Lighthouse",
        keywords: "status telemetry metrics uptime latency",
        action: () => {
          onClose();
          router.push("/status");
        },
      },
      {
        id: "nav-api-me",
        label: "Open JSON Profile (/api/me)",
        hint: "Machine-readable profile JSON",
        keywords: "api me json profile",
        action: () => {
          onClose();
          window.open("/api/me", "_blank");
        },
      },
      {
        id: "copy-email",
        label: `Copy Email (${PORTFOLIO_CONTENT.profile.email})`,
        hint: "Copy to clipboard",
        keywords: "copy email contact kushal",
        action: () => {
          navigator.clipboard
            .writeText(PORTFOLIO_CONTENT.profile.email)
            .catch(() => {});
          sound.playKaChunk();
          setToast("Email copied to clipboard");
          setTimeout(() => {
            setToast(null);
            onClose();
          }, 700);
        },
      },
      {
        id: "open-github",
        label: "Open GitHub (github.com/kushal4345)",
        hint: "External link",
        keywords: "github code repos",
        action: () => {
          onClose();
          window.open(PORTFOLIO_CONTENT.profile.links.github, "_blank");
        },
      },
      {
        id: "replay-run",
        label: "Replay Agent Orchestration Run",
        hint: "Re-run the 9-node graph sequence",
        keywords: "replay run graph animate",
        action: () => {
          onClose();
          onReplayRun();
        },
      },
      {
        id: "toggle-theme",
        label: `Switch to ${theme === "light" ? "Operations Room (Dark)" : "Paper Mode (Light)"}`,
        hint: "Toggle visual theme",
        keywords: "theme dark light paper operations room",
        action: () => {
          toggleTheme();
          onClose();
        },
      },
    ];
  }, [onAskQuestion, onClose, onReplayRun, onSelectNode, router, theme, toggleTheme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.hint.toLowerCase().includes(q) ||
        c.keywords.toLowerCase().includes(q)
    );
  }, [commands, query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((i) =>
          filtered.length ? (i - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === "Enter" && filtered[selectedIndex]) {
        e.preventDefault();
        filtered[selectedIndex].action();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [filtered, onClose, open, selectedIndex]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-20 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command Palette"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl border border-[var(--amber)] bg-[var(--surface)] text-[var(--text)] shadow-2xl"
      >
        <div className="flex items-center gap-2 border-b border-[var(--border)] bg-[var(--bg)] px-4 py-2.5">
          <span className="text-xs font-semibold text-[var(--amber)]">⌘K</span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder='Type a command (e.g. "explain autops", "nerv", "status", "email")...'
            className="flex-1 bg-transparent text-xs text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer text-[10px] text-[var(--text-muted)] hover:text-[var(--text)]"
          >
            ESC
          </button>
        </div>

        {toast && (
          <div className="border-b border-[var(--border)] bg-[var(--amber-dim)] px-4 py-1.5 text-[11px] font-medium text-[var(--amber)]">
            ✓ {toast}
          </div>
        )}

        <ul className="max-h-80 overflow-y-auto divide-y divide-[var(--border)]">
          {filtered.length === 0 ? (
            <li className="px-4 py-6 text-center text-xs text-[var(--text-muted)]">
              No matching commands.
            </li>
          ) : (
            filtered.map((cmd, idx) => (
              <li key={cmd.id}>
                <button
                  type="button"
                  onClick={cmd.action}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-left text-xs transition-colors ${
                    idx === selectedIndex
                      ? "bg-[var(--amber-dim)] text-[var(--text)]"
                      : "hover:bg-[var(--bg)]"
                  }`}
                >
                  <span className="font-medium">{cmd.label}</span>
                  <span className="truncate text-[10px] text-[var(--text-muted)]">
                    {cmd.hint}
                  </span>
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
