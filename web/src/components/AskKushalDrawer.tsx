"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PORTFOLIO_CONTENT } from "@/data/content";
import { sound } from "@/lib/sound";

interface Citation {
  source: string;
  section: string;
}

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
  citations?: Citation[];
  mode?: string;
}

interface AskKushalDrawerProps {
  open: boolean;
  initialQuestion?: string | null;
  onClearInitialQuestion?: () => void;
  onClose: () => void;
}

interface ParsedAssistantOutput {
  traceLines: string[];
  hasTrace: boolean;
  body: string;
  srcLine: string | null;
  followUps: string[];
}

function parseAssistantMessage(raw: string): ParsedAssistantOutput {
  let remaining = raw;
  let traceLines: string[] = [];
  let hasTrace = false;

  const completeTraceMatch = remaining.match(/<trace>([\s\S]*?)<\/trace>/i);
  if (completeTraceMatch) {
    hasTrace = true;
    traceLines = completeTraceMatch[1]
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    remaining = remaining.replace(completeTraceMatch[0], "").trim();
  } else {
    // Support line-by-line streaming while <trace> is still open
    const openTraceMatch = remaining.match(/<trace>([\s\S]*)$/i);
    if (openTraceMatch) {
      hasTrace = true;
      traceLines = openTraceMatch[1]
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      remaining = remaining.replace(openTraceMatch[0], "").trim();
    }
  }

  // Split follow-ups cleanly even if multiple "→" appear on the same line
  const followUps: string[] = [];
  let srcLine: string | null = null;
  const bodyLines: string[] = [];

  for (const line of remaining.split("\n")) {
    const trimmed = line.trim();
    if (/^src:/i.test(trimmed)) {
      srcLine = trimmed;
      continue;
    }

    if (trimmed.includes("→")) {
      const [beforeArrow, ...arrowParts] = trimmed.split("→");
      if (beforeArrow.trim()) {
        bodyLines.push(beforeArrow.trim());
      }
      for (const part of arrowParts) {
        const q = part.trim();
        if (q) followUps.push(q);
      }
      continue;
    }

    bodyLines.push(line);
  }

  return {
    traceLines,
    hasTrace,
    body: bodyLines.join("\n").trim(),
    srcLine,
    followUps,
  };
}

export function AskKushalDrawer({
  open,
  initialQuestion,
  onClearInitialQuestion,
  onClose,
}: AskKushalDrawerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  const askQuestion = async (questionText: string) => {
    const q = questionText.trim();
    if (!q || loading) return;

    setInput("");
    setLoading(true);
    setMessages((prev) => [
      ...prev,
      { role: "user", text: q },
      { role: "assistant", text: "", citations: [] },
    ]);

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });

      if (!res.ok || !res.body) {
        throw new Error(`HTTP ${res.status}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split("\n\n");
        buffer = lines.pop() ?? "";

        for (const block of lines) {
          const dataLine = block
            .split("\n")
            .find((ln) => ln.startsWith("data: "));
          if (!dataLine) continue;
          const payload = JSON.parse(dataLine.slice(6)) as {
            type: "token" | "done";
            text?: string;
            citations?: Citation[];
            mode?: string;
          };

          if (payload.type === "token" && payload.text) {
            if (payload.text.includes("[retrieve]") || payload.text.includes("[rank]")) {
              sound.playGeigerBlip();
            } else if (Math.random() < 0.35) {
              sound.playTypewriterTick();
            }
            setMessages((prev) => {
              const updated = [...prev];
              const last = updated[updated.length - 1];
              if (last && last.role === "assistant") {
                updated[updated.length - 1] = {
                  ...last,
                  text: last.text + payload.text,
                };
              }
              return updated;
            });
          } else if (payload.type === "done") {
            setMessages((prev) => {
              const updated = [...prev];
              const last = updated[updated.length - 1];
              if (last && last.role === "assistant") {
                updated[updated.length - 1] = {
                  ...last,
                  citations: payload.citations ?? [],
                  mode: payload.mode,
                };
              }
              return updated;
            });
          }
        }
      }
    } catch {
      setMessages((prev) => {
        const updated = [...prev];
        const last = updated[updated.length - 1];
        if (last && last.role === "assistant") {
          updated[updated.length - 1] = {
            ...last,
            text: "Error reaching Ask Kushal endpoint. Email kushalsharm4345@gmail.com directly.",
          };
        }
        return updated;
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && initialQuestion) {
      askQuestion(initialQuestion);
      onClearInitialQuestion?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialQuestion]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px]"
            aria-hidden="true"
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Ask Kushal RAG Assistant"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 320 }}
            className="fixed top-0 right-0 bottom-0 z-50 flex w-full max-w-lg flex-col border-l border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text)] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between border-b border-[var(--border)] bg-[var(--bg)] px-5 py-4">
              <div>
                <div className="text-[10px] uppercase tracking-widest text-[var(--amber)]">
                  ASK_KUSHAL // PORTFOLIO ASSISTANT
                </div>
                <h2 className="mt-0.5 font-human text-2xl italic">
                  Ask Kushal
                </h2>
                <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                  Ask about projects, architecture decisions, internship work, or availability.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  sound.playClosePop();
                  onClose();
                }}
                className="cursor-pointer border border-[var(--border-strong)] bg-[var(--surface)] px-2.5 py-1 text-[11px] hover:border-[var(--amber)] hover:text-[var(--amber)]"
              >
                ESC / CLOSE
              </button>
            </div>

            {/* Suggested Questions */}
            <div className="border-b border-[var(--border)] bg-[var(--bg)]/60 px-5 py-3">
              <div className="mb-1.5 text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
                SUGGESTED QUERIES
              </div>
              <div className="flex flex-wrap gap-1.5">
                {PORTFOLIO_CONTENT.suggestedQuestions.map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={loading}
                    onClick={() => askQuestion(q)}
                    className="cursor-pointer border border-[var(--border-strong)] bg-[var(--surface)] px-2 py-1 text-left text-[11px] text-[var(--text)] transition-colors hover:border-[var(--amber)] hover:text-[var(--amber)] disabled:opacity-50"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            {/* Chat Thread */}
            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
              {messages.length === 0 && (
                <div className="border border-dashed border-[var(--border-strong)] p-4 text-xs text-[var(--text-muted)]">
                  Pick a suggested query above or ask about NERV, Autops, DocPilot AI, Paramount Merchant Navy, or Kushal&apos;s background.
                </div>
              )}

              {messages.map((msg, i) => {
                const parsed =
                  msg.role === "assistant" && msg.text
                    ? parseAssistantMessage(msg.text)
                    : null;

                return (
                  <div
                    key={i}
                    className={`border p-3 text-xs leading-relaxed ${
                      msg.role === "user"
                        ? "ml-6 border-[var(--amber)] bg-[var(--amber-dim)]/40"
                        : "mr-2 border-[var(--border-strong)] bg-[var(--bg)]"
                    }`}
                  >
                    <div className="mb-1.5 flex items-center justify-between text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
                      <span>{msg.role === "user" ? "YOU" : "KUSHAL-RAG"}</span>
                    </div>

                    {msg.role === "user" ? (
                      <div className="whitespace-pre-wrap text-[var(--text)]">
                        {msg.text}
                      </div>
                    ) : !msg.text ? (
                      <div className="text-[var(--text-muted)]">
                        {loading && i === messages.length - 1 ? "Retrieving..." : ""}
                      </div>
                    ) : parsed ? (
                      <div className="space-y-2.5">
                        {parsed.hasTrace && parsed.traceLines.length > 0 && (
                          <details
                            open
                            className="border border-[var(--amber)]/50 bg-[var(--amber-dim)]/30 px-2.5 py-2 font-mono text-[10px] leading-relaxed text-[var(--amber)]"
                          >
                            <summary className="cursor-pointer select-none font-semibold uppercase tracking-widest">
                              RETRIEVAL TRACE ({parsed.traceLines.length} lines)
                            </summary>
                            <div className="mt-1.5 space-y-0.5 border-t border-[var(--amber)]/25 pt-1.5">
                              {parsed.traceLines.map((tl, idx) => (
                                <div key={idx} className="break-words">
                                  {tl}
                                </div>
                              ))}
                            </div>
                          </details>
                        )}

                        {parsed.body && (
                          <div className="whitespace-pre-wrap text-[var(--text)]">
                            {parsed.body}
                          </div>
                        )}

                        {parsed.srcLine && (
                          <div className="border-t border-[var(--border)] pt-1.5 text-[10px] text-[var(--text-muted)]">
                            {parsed.srcLine}
                          </div>
                        )}

                        {parsed.followUps.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {parsed.followUps.map((fq, idx) => (
                              <button
                                key={idx}
                                type="button"
                                disabled={loading}
                                onClick={() => askQuestion(fq)}
                                className="cursor-pointer border border-[var(--border-strong)] bg-[var(--surface)] px-2.5 py-1 text-left text-[11px] text-[var(--text)] transition-colors hover:border-[var(--amber)] hover:text-[var(--amber)] disabled:opacity-50"
                              >
                                → {fq}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : null}

                    {msg.citations && msg.citations.length > 0 && !parsed?.srcLine && (
                      <div className="mt-2.5 border-t border-[var(--border)] pt-2">
                        <div className="mb-1 text-[9px] uppercase tracking-widest text-[var(--amber)]">
                          SOURCES
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {msg.citations.map((c, idx) => (
                            <span
                              key={`${c.source}-${idx}`}
                              className="border border-[var(--border)] bg-[var(--surface)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]"
                            >
                              {c.source} · {c.section}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                askQuestion(input);
              }}
              className="flex gap-2 border-t border-[var(--border)] bg-[var(--bg)] px-5 py-3"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about NERV, Autops, Paramount..."
                disabled={loading}
                className="flex-1 border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--amber)] focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading || input.trim().length < 2}
                className="cursor-pointer border border-[var(--amber)] bg-[var(--amber)] px-3.5 py-1.5 text-xs font-semibold text-[#0B0B0A] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "..." : "ASK"}
              </button>
            </form>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
