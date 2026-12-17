"use client";

import React, { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PORTFOLIO_CONTENT } from "@/data/content";
import { sound } from "@/lib/sound";

interface RunLogStreamProps {
  logs: string[];
  runState: "running" | "complete";
}

export function RunLogStream({ logs, runState }: RunLogStreamProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <section
      aria-label="Execution log and summary"
      className="relative z-20 border-t border-[var(--border)] bg-[var(--surface)]/95 px-4 py-3 backdrop-blur-sm md:px-6"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Left: Scrollable Execution Trace */}
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex items-center justify-between text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
            <div className="flex items-center gap-2">
              <span>EXECUTION TRACE</span>
              <span className="text-[var(--border-strong)]">|</span>
              <span>{logs.length} EVENTS</span>
            </div>
            <span className="hidden sm:inline">scroll for full trace</span>
          </div>
          <div
            ref={scrollRef}
            onScroll={(e) => {
              const el = e.currentTarget;
              const max = Math.max(1, el.scrollHeight - el.clientHeight);
              sound.playScrollTick(el.scrollTop / max);
            }}
            aria-live="polite"
            className="h-24 overflow-y-auto border border-[var(--border)] bg-[var(--bg)] px-3 py-2 font-mono text-[11px] leading-relaxed"
          >
            {logs.length === 0 ? (
              <span className="text-[var(--text-muted)]">
                [00:00] initializing langgraph_orchestrator...
              </span>
            ) : (
              logs.map((line, i) => {
                const isFail = line.includes("→ fail");
                return (
                  <div
                    key={`${line}-${i}`}
                    className={`whitespace-pre-wrap break-words ${
                      isFail ? "font-medium text-[#FF4B2B]" : "text-[var(--text)]"
                    }`}
                  >
                    <span className={isFail ? "text-[#FF4B2B]" : "text-[var(--amber)]"}>
                      ›
                    </span>{" "}
                    {line}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Balanced serif-italic quote */}
        <div className="flex flex-col items-start gap-1.5 lg:max-w-lg lg:items-end lg:text-right">
          <AnimatePresence mode="wait">
            {runState === "complete" ? (
              <motion.p
                key="pitch-ready"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="font-human text-xl italic leading-snug text-[var(--text)] [text-wrap:balance] md:text-2xl"
              >
                &ldquo;{PORTFOLIO_CONTENT.profile.pitch}&rdquo;
              </motion.p>
            ) : (
              <motion.p
                key="pitch-running"
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.75 }}
                className="text-xs uppercase tracking-widest text-[var(--amber)]"
              >
                Running system diagnostics across 9 nodes...
              </motion.p>
            )}
          </AnimatePresence>

          <div className="text-[11px] text-[var(--text-muted)]">
            <a
              href={`mailto:${PORTFOLIO_CONTENT.profile.email}`}
              className="underline decoration-[var(--border-strong)] underline-offset-4 hover:text-[var(--amber)] hover:decoration-[var(--amber)]"
            >
              {PORTFOLIO_CONTENT.profile.email}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
