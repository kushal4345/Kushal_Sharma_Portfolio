"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { NodeId, PORTFOLIO_CONTENT } from "@/data/content";
import { TopBar } from "./TopBar";
import { AgentGraph, AutopsState } from "./AgentGraph";
import { RunLogStream } from "./RunLogStream";
import { CaseFileDrawer } from "./CaseFileDrawer";
import { AskKushalDrawer } from "./AskKushalDrawer";
import { CommandPalette } from "./CommandPalette";
import { RecruiterModeView } from "./RecruiterModeView";
import { sound } from "@/lib/sound";

interface TimelineEvent {
  delay: number;
  step: number;
  resolveNode?: NodeId;
  autopsState?: AutopsState;
  log: string;
  soundCue?: "boot" | "hop" | "ok" | "retry" | "recovery" | "none";
  hopIndex?: number;
  complete?: boolean;
}

const RUN_TIMELINE: TimelineEvent[] = [
  {
    delay: 100,
    step: 1,
    resolveNode: "identity",
    log: "[00:00] identity_boot → ok 18ms (Greater Noida, IN)",
    soundCue: "boot",
  },
  {
    delay: 380,
    step: 2,
    resolveNode: "nerv",
    log: "[00:01] resume_analyzer → ok 212ms (NERV: 100+ live)",
    soundCue: "hop",
    hopIndex: 1,
  },
  {
    delay: 660,
    step: 2,
    autopsState: "running",
    log: "[00:02] ci_sandbox_worker → running (e2b cloud sandbox)",
    soundCue: "hop",
    hopIndex: 2,
  },
  {
    delay: 980,
    step: 3,
    autopsState: "retry",
    log: "[00:04] test_runner → fail (a missing semicolon, as it always is)",
    soundCue: "retry",
  },
  {
    delay: 1380,
    step: 4,
    resolveNode: "autops",
    autopsState: "ok",
    log: "[00:05] fix_agent → ok 340ms (E2B sandbox · HITL PR)",
    soundCue: "recovery",
  },
  {
    delay: 1650,
    step: 5,
    resolveNode: "docpilot",
    log: "[00:06] hybrid_rag → ok 84ms (Qdrant + BM25 + RRF)",
    soundCue: "hop",
    hopIndex: 4,
  },
  {
    delay: 1920,
    step: 6,
    resolveNode: "hackathons",
    log: "[00:07] rank_verify → ok 41ms (3 wins · Top 8 / 500+ NIT KKR)",
    soundCue: "hop",
    hopIndex: 5,
  },
  {
    delay: 2140,
    step: 6,
    resolveNode: "paramount",
    log: "[00:08] portal_sync → ok 129ms (5,000+ student records)",
    soundCue: "hop",
    hopIndex: 6,
  },
  {
    delay: 2350,
    step: 7,
    resolveNode: "opensource",
    log: "[00:09] oss_registry → ok 64ms (Express.js, AsyncAPI, MLSA)",
    soundCue: "hop",
    hopIndex: 7,
  },
  {
    delay: 2560,
    step: 8,
    resolveNode: "skills",
    log: "[00:10] dep_graph_resolve → ok 53ms (6 layers)",
    soundCue: "hop",
    hopIndex: 8,
  },
  {
    delay: 2780,
    step: 9,
    resolveNode: "contact",
    log: "[00:11] dispatch_ready → ok 12ms (1800+ LC · 750+ solved)",
    soundCue: "ok",
    complete: true,
  },
  // Humor lines only appear AFTER the 3-second mark so serious proof lands first
  {
    delay: 3600,
    step: 9,
    log: "[00:12] coffee_service → degraded (retrying)",
    soundCue: "none",
  },
  {
    delay: 4400,
    step: 9,
    log: "[00:13] sleep.service → not found",
    soundCue: "none",
  },
  {
    delay: 5200,
    step: 9,
    log: "[00:14] imposter_syndrome.exe → killed (pid 1337)",
    soundCue: "none",
  },
];

const KONAMI_SEQ = [
  "arrowup",
  "arrowup",
  "arrowdown",
  "arrowdown",
  "arrowleft",
  "arrowright",
  "arrowleft",
  "arrowright",
  "b",
  "a",
];

export function ControlRoom() {
  const [activeStep, setActiveStep] = useState<number>(0);
  const [resolvedNodes, setResolvedNodes] = useState<Set<NodeId>>(new Set());
  const [autopsState, setAutopsState] = useState<AutopsState>("idle");
  const [logs, setLogs] = useState<string[]>([]);
  const [runState, setRunState] = useState<"running" | "complete">("running");
  const [selectedNode, setSelectedNode] = useState<NodeId | null>(null);
  const [inspectedNodes, setInspectedNodes] = useState<Set<NodeId>>(new Set());
  const [askOpen, setAskOpen] = useState<boolean>(false);
  const [askInitialQuestion, setAskInitialQuestion] = useState<string | null>(null);
  const [paletteOpen, setPaletteOpen] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [showSoundHint, setShowSoundHint] = useState<boolean>(true);
  const [recruiterMode, setRecruiterMode] = useState<boolean>(false);
  const [showHireHint, setShowHireHint] = useState<boolean>(false);
  const [hireHintDismissed, setHireHintDismissed] = useState<boolean>(false);
  const [sudoOverlay, setSudoOverlay] = useState<boolean>(false);
  const [konamiOverlay, setKonamiOverlay] = useState<boolean>(false);
  const [commitCopied, setCommitCopied] = useState<boolean>(false);

  const timersRef = useRef<number[]>([]);
  const idleTimerRef = useRef<number | null>(null);
  const konamiBufferRef = useRef<string[]>([]);
  const textBufferRef = useRef<string>("");

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    const initialSound = sound.loadPreference();
    setSoundEnabled(initialSound);
    if (initialSound) {
      setShowSoundHint(false);
    }
    const unlockOnGesture = () => {
      void sound.unlock();
    };
    window.addEventListener("touchstart", unlockOnGesture, { passive: true });
    window.addEventListener("pointerdown", unlockOnGesture, { passive: true });
    window.addEventListener("keydown", unlockOnGesture);
    return () => {
      window.removeEventListener("touchstart", unlockOnGesture);
      window.removeEventListener("pointerdown", unlockOnGesture);
      window.removeEventListener("keydown", unlockOnGesture);
    };
  }, []);

  const startAutoRun = useCallback(() => {
    clearTimers();

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const nodes = PORTFOLIO_CONTENT.nodes;

    if (prefersReduced) {
      setResolvedNodes(new Set(nodes.map((n) => n.id)));
      setAutopsState("ok");
      setLogs(RUN_TIMELINE.filter((e) => e.delay < 3000).map((e) => e.log));
      setActiveStep(9);
      setRunState("complete");
      return;
    }

    setRunState("running");
    setActiveStep(0);
    setResolvedNodes(new Set());
    setAutopsState("idle");
    setLogs([]);

    RUN_TIMELINE.forEach((event) => {
      const t = window.setTimeout(() => {
        setActiveStep(event.step);
        if (event.autopsState) setAutopsState(event.autopsState);
        if (event.resolveNode) {
          const nodeToResolve = event.resolveNode;
          setResolvedNodes((prev) => {
            const next = new Set(prev);
            next.add(nodeToResolve);
            return next;
          });
        }
        setLogs((prev) => [...prev, event.log]);

        if (event.soundCue === "boot") sound.playBoot();
        else if (event.soundCue === "hop") sound.playEdgeHop(event.hopIndex ?? 0);
        else if (event.soundCue === "retry") sound.playAutopsRetry();
        else if (event.soundCue === "recovery") sound.playAutopsRecovery();
        else if (event.soundCue === "ok") sound.playNodeOk();

        if (event.complete) {
          setRunState("complete");
        }
      }, event.delay);
      timersRef.current.push(t);
    });
  }, []);

  useEffect(() => {
    startAutoRun();
    return () => clearTimers();
  }, [startAutoRun]);

  // 45-second engagement hint toast (shown once, dismissible)
  useEffect(() => {
    if (hireHintDismissed || recruiterMode) return;
    const t = window.setTimeout(() => {
      setShowHireHint(true);
    }, 45000);
    return () => window.clearTimeout(t);
  }, [hireHintDismissed, recruiterMode]);

  // 20-second idle log line
  useEffect(() => {
    if (recruiterMode) return;
    const resetIdle = () => {
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = window.setTimeout(() => {
        setLogs((prev) => {
          const msg = "[idle] still here? the offer letter pipeline is waiting for input";
          if (prev[prev.length - 1] === msg) return prev;
          return [...prev, msg];
        });
      }, 20000);
    };

    resetIdle();
    window.addEventListener("mousemove", resetIdle);
    window.addEventListener("keydown", resetIdle);
    window.addEventListener("touchstart", resetIdle);
    return () => {
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      window.removeEventListener("mousemove", resetIdle);
      window.removeEventListener("keydown", resetIdle);
      window.removeEventListener("touchstart", resetIdle);
    };
  }, [recruiterMode]);

  // Global keyboard shortcuts: Cmd/Ctrl+K, Konami code, and `sudo hire kushal`
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        sound.playMechanicalKey();
        setPaletteOpen((prev) => !prev);
        return;
      }

      const target = e.target as HTMLElement | null;
      const isTypingInField =
        target?.tagName === "INPUT" || target?.tagName === "TEXTAREA";
      if (isTypingInField) return;

      const keyLower = e.key.toLowerCase();

      // Konami tracker
      konamiBufferRef.current = [...konamiBufferRef.current, keyLower].slice(
        -KONAMI_SEQ.length
      );
      if (
        konamiBufferRef.current.length === KONAMI_SEQ.length &&
        konamiBufferRef.current.every((k, i) => k === KONAMI_SEQ[i])
      ) {
        setKonamiOverlay(true);
        sound.playKonamiFanfare();
        konamiBufferRef.current = [];
      }

      // `sudo hire kushal` global tracker
      if (e.key.length === 1) {
        textBufferRef.current = (textBufferRef.current + keyLower).slice(-32);
        if (textBufferRef.current.endsWith("sudo hire kushal")) {
          setSudoOverlay(true);
          sound.playAutopsRetry();
          textBufferRef.current = "";
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    setShowSoundHint(false);
    sound.setEnabled(next);
    if (next) {
      void sound.unlock().then(() => sound.playBoot());
    }
  };

  const handleToggleRecruiterMode = () => {
    const next = !recruiterMode;
    setRecruiterMode(next);
    sound.recruiterMode = next;
    if (next) {
      setSelectedNode(null);
      setAskOpen(false);
      setPaletteOpen(false);
    }
  };

  const handleSelectNode = (id: NodeId) => {
    sound.playNodeClick();
    sound.playFunnyNodeClick(id);
    if (id === "contact") {
      setLogs((prev) => [...prev, "[connecting] 56k handshake..."]);
      window.setTimeout(() => {
        setLogs((prev) => [...prev, "[connecting] 56k handshake... connected"]);
      }, 1900);
    }

    setSelectedNode(id === selectedNode ? null : id);

    setInspectedNodes((prev) => {
      const next = new Set(prev);
      next.add(id);
      if (next.size >= 2 && !hireHintDismissed) {
        setShowHireHint(true);
      }
      return next;
    });
  };

  const handleGitCommitHire = () => {
    navigator.clipboard.writeText(PORTFOLIO_CONTENT.profile.email).catch(() => {});
    sound.playKaChunk();
    setCommitCopied(true);
    setLogs((prev) => [
      ...prev,
      "[main 4f2a9c1] hire kushal → 1 file changed, 1 great decision",
    ]);
    window.setTimeout(() => setCommitCopied(false), 2200);
  };

  return (
    <div className="ops-grid flex min-h-screen flex-col justify-between overflow-x-hidden bg-[var(--bg)] text-[var(--text)]">
      <TopBar
        runState={runState}
        soundEnabled={soundEnabled}
        showSoundHint={showSoundHint}
        recruiterMode={recruiterMode}
        onToggleSound={handleToggleSound}
        onToggleRecruiterMode={handleToggleRecruiterMode}
        onReplay={startAutoRun}
        onOpenAsk={() => setAskOpen(true)}
        onOpenPaletteHint={() => {
          sound.playMechanicalKey();
          setPaletteOpen(true);
        }}
      />

      {recruiterMode ? (
        <RecruiterModeView onExit={handleToggleRecruiterMode} />
      ) : (
        <>
          {/* Identity Header + Stats Strip */}
          <section className="relative z-10 border-b border-[var(--border)] bg-[var(--surface)]/75 px-4 py-3 backdrop-blur-sm md:px-6">
            <div className="mx-auto flex max-w-7xl flex-col gap-2">
              <div className="flex flex-col gap-1 md:flex-row md:items-baseline md:justify-between">
                <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-4">
                  <h1 className="font-human text-3xl italic leading-none tracking-tight text-[var(--text)] sm:text-4xl">
                    Kushal Sharma
                  </h1>
                  <p className="text-xs text-[var(--text-muted)]">
                    Backend + AI engineer · Final-year CSE · Greater Noida
                  </p>
                </div>

                <div className="text-[11px] text-[var(--amber)]">
                  click a node to inspect
                </div>
              </div>

              {/* Stats Strip with dry hover tooltips */}
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] leading-snug text-[var(--text)]">
                <span
                  title="Including 1st of 700+ at Hack O'Clock"
                  className="cursor-help font-medium text-[var(--amber)] underline decoration-dotted underline-offset-4"
                >
                  3 hackathon wins
                </span>
                <span className="text-[var(--text-muted)]" aria-hidden="true">
                  ·
                </span>
                <span
                  title="Judged by a panel that included a Microsoft employee"
                  className="cursor-help"
                >
                  1st of 700+ teams
                </span>
                <span className="text-[var(--text-muted)]" aria-hidden="true">
                  ·
                </span>
                <span
                  title="Real college placement screening, not a synthetic load test"
                  className="cursor-help"
                >
                  100+ concurrent users on NERV
                </span>
                <span className="text-[var(--text-muted)]" aria-hidden="true">
                  ·
                </span>
                <span
                  title="Paramount Merchant Navy student operations portal"
                  className="cursor-help"
                >
                  5,000+ students served
                </span>
                <span className="text-[var(--text-muted)]" aria-hidden="true">
                  ·
                </span>
                <span
                  title="yes, I do touch grass, just after the contest"
                  className="cursor-help underline decoration-dotted underline-offset-4"
                >
                  1800+ LC
                </span>
              </div>
            </div>
          </section>

          {/* Main Graph Viewport */}
          <main className="relative flex flex-1 flex-col">
            <AgentGraph
              activeStep={activeStep}
              resolvedNodes={resolvedNodes}
              autopsState={autopsState}
              selectedNode={selectedNode}
              onSelectNode={handleSelectNode}
            />

            {/* Persistent corner git-commit CTA */}
            <div className="fixed bottom-32 left-4 z-20 hidden md:block">
              <button
                type="button"
                onClick={handleGitCommitHire}
                className="cursor-pointer border border-[var(--border-strong)] bg-[var(--surface)]/95 px-2.5 py-1 text-[11px] text-[var(--text)] shadow-sm transition-colors hover:border-[var(--amber)] hover:text-[var(--amber)]"
                title={`Copy ${PORTFOLIO_CONTENT.profile.email}`}
              >
                {commitCopied
                  ? "✓ copied email (4f2a9c1)"
                  : 'git commit -m "hire kushal"'}
              </button>
            </div>

            {/* Non-blocking 2-service / 45s conversion hint */}
            {showHireHint && !hireHintDismissed && (
              <div className="fixed right-4 bottom-24 left-4 z-30 flex items-center justify-between gap-3 border border-[var(--amber)] bg-[var(--surface-elevated)] px-3 py-2 text-[11px] shadow-lg sm:left-auto sm:bottom-32 sm:max-w-sm">
                <span>
                  <span className="text-[var(--amber)]">[hint]</span>{" "}
                  you&apos;ve inspected {Math.max(2, inspectedNodes.size)} services.
                  want the full system?{" "}
                  <a
                    href={`mailto:${PORTFOLIO_CONTENT.profile.email}`}
                    className="font-semibold text-[var(--amber)] underline"
                  >
                    → email
                  </a>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setHireHintDismissed(true);
                    setShowHireHint(false);
                  }}
                  className="cursor-pointer px-1 text-[var(--text-muted)] hover:text-[var(--text)]"
                  aria-label="Dismiss hint"
                >
                  ×
                </button>
              </div>
            )}
          </main>

          <CaseFileDrawer
            nodeId={selectedNode}
            onClose={() => setSelectedNode(null)}
            onSelectNode={handleSelectNode}
          />

          <AskKushalDrawer
            open={askOpen}
            initialQuestion={askInitialQuestion}
            onClearInitialQuestion={() => setAskInitialQuestion(null)}
            onClose={() => setAskOpen(false)}
          />

          <CommandPalette
            open={paletteOpen}
            onClose={() => setPaletteOpen(false)}
            onSelectNode={handleSelectNode}
            onAskQuestion={(q) => {
              setAskInitialQuestion(q);
              setAskOpen(true);
            }}
            onReplayRun={startAutoRun}
          />

          <RunLogStream logs={logs} runState={runState} />
        </>
      )}

      {/* Global `sudo hire kushal` terminal modal */}
      {sudoOverlay && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4"
          onClick={() => setSudoOverlay(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md border border-[#FF4B2B] bg-[#0B0B0A] p-5 font-mono text-xs text-[#EDE8DC] shadow-2xl"
          >
            <div className="text-[#FFB000]">$ sudo hire kushal</div>
            <div className="mt-2 text-[#9A9488]">
              [sudo] checking recruiter privileges... uid=visitor(guest)
            </div>
            <div className="mt-1 text-[#FF4B2B]">
              Permission denied: this decision requires a human.
            </div>
            <div className="mt-3">
              Contact:{" "}
              <a
                href={`mailto:${PORTFOLIO_CONTENT.profile.email}`}
                className="text-[#FFB000] underline"
              >
                {PORTFOLIO_CONTENT.profile.email}
              </a>
            </div>
            <button
              type="button"
              onClick={() => setSudoOverlay(false)}
              className="mt-4 cursor-pointer border border-[#3D3A33] px-3 py-1 text-[11px] hover:border-[#FFB000]"
            >
              [CLOSE]
            </button>
          </div>
        </div>
      )}

      {/* Konami Code Achievement Overlay */}
      {konamiOverlay && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4"
          onClick={() => setKonamiOverlay(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md border-2 border-[#FFB000] bg-[#0B0B0A] p-6 text-center font-mono text-[#EDE8DC] shadow-2xl"
          >
            <div className="text-xs uppercase tracking-widest text-[#FFB000]">
              ★ ACHIEVEMENT UNLOCKED ★
            </div>
            <div className="mt-2 font-human text-3xl italic text-[#EDE8DC]">
              Root Access Granted (Almost)
            </div>
            <p className="mt-2 text-xs text-[#9A9488]">
              You entered the Konami code in a backend engineer&apos;s control room.
            </p>
            <div className="mt-4 flex justify-center gap-3 text-xs">
              <a
                href={`mailto:${PORTFOLIO_CONTENT.profile.email}`}
                className="border border-[#FFB000] bg-[#FFB000] px-3 py-1.5 font-semibold text-[#0B0B0A]"
              >
                Email Kushal
              </a>
              <button
                type="button"
                onClick={() => setKonamiOverlay(false)}
                className="cursor-pointer border border-[#3D3A33] px-3 py-1.5"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
