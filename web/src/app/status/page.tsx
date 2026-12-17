"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ThemeToggleButton } from "@/components/ThemeToggleButton";
import type { TelemetrySnapshot } from "@/lib/telemetryStore";

export default function StatusPage() {
  const [data, setData] = useState<TelemetrySnapshot | null>(null);

  useEffect(() => {
    const load = () => {
      fetch("/api/telemetry")
        .then((r) => r.json())
        .then((d: TelemetrySnapshot) => setData(d))
        .catch(() => {});
    };
    load();
    const id = window.setInterval(load, 5000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <header className="border-b border-[var(--border)] bg-[var(--surface)] px-4 py-3 md:px-6">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="border border-[var(--amber)] bg-[var(--amber-dim)] px-3 py-1 text-xs font-medium text-[var(--amber)] hover:bg-[var(--amber)] hover:text-[#0B0B0A]"
            >
              ← Control Room
            </Link>
            <Link
              href="/readable"
              className="border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-1 text-xs hover:border-[var(--amber)]"
            >
              Readable Brief
            </Link>
          </div>
          <ThemeToggleButton />
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-8 px-4 py-8 md:px-6">
        <div className="border-b border-[var(--border)] pb-4">
          <div className="text-[10px] uppercase tracking-widest text-[var(--amber)]">
            LIVE TELEMETRY // /STATUS
          </div>
          <h1 className="mt-1 font-human text-4xl italic">
            Control Room System Status
          </h1>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Live runtime counters from this Next.js instance alongside clearly labeled sample deploy &amp; Lighthouse targets.
          </p>
        </div>

        {/* Live Runtime Metrics */}
        <section>
          <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-[var(--amber)]">
            01 // LIVE RUNTIME METRICS (REAL IN-MEMORY TELEMETRY)
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="border border-[var(--border-strong)] bg-[var(--surface)] p-4">
              <div className="text-[10px] uppercase text-[var(--text-muted)]">
                Uptime
              </div>
              <div className="mt-1 text-2xl font-semibold text-[var(--amber)]">
                {data ? `${data.uptimeSeconds}s` : "..."}
              </div>
              <div className="mt-1 text-[10px] text-[var(--text-muted)]">
                99.9% (excluding my sleep schedule)
              </div>
            </div>
            <div className="border border-[var(--border-strong)] bg-[var(--surface)] p-4">
              <div className="text-[10px] uppercase text-[var(--text-muted)]">
                API Requests (Instance)
              </div>
              <div className="mt-1 text-2xl font-semibold">
                {data ? data.totalRequests : "..."}
              </div>
              <div className="mt-1 text-[10px] text-[var(--text-muted)]">
                bugs in production: 0 known, N unknown
              </div>
            </div>
            <div className="border border-[var(--border-strong)] bg-[var(--surface)] p-4">
              <div className="text-[10px] uppercase text-[var(--text-muted)]">
                p50 Latency
              </div>
              <div className="mt-1 text-2xl font-semibold">
                {data ? `${data.p50LatencyMs} ms` : "..."}
              </div>
            </div>
            <div className="border border-[var(--border-strong)] bg-[var(--surface)] p-4">
              <div className="text-[10px] uppercase text-[var(--text-muted)]">
                p95 Latency
              </div>
              <div className="mt-1 text-2xl font-semibold">
                {data ? `${data.p95LatencyMs} ms` : "..."}
              </div>
            </div>
          </div>
        </section>

        {/* Sample Build & Lighthouse Metrics */}
        <section>
          <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-[var(--text-muted)]">
            02 // BUILD &amp; LIGHTHOUSE METRICS (SAMPLE DATA — VERIFY IN PROD)
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="border border-[var(--border)] bg-[var(--surface)] p-4">
              <div className="text-[10px] uppercase text-[var(--text-muted)]">
                Last Deploy (Sample)
              </div>
              <div className="mt-1 text-xs font-medium">
                {data?.sampleMetrics.lastDeploy ?? "2026-12-18T00:00:00Z (sample)"}
              </div>
            </div>
            <div className="border border-[var(--border)] bg-[var(--surface)] p-4">
              <div className="text-[10px] uppercase text-[var(--text-muted)]">
                Readable JS Budget (Sample)
              </div>
              <div className="mt-1 text-sm font-semibold">
                ~{data?.sampleMetrics.buildSizeGzippedKb ?? 98} KB gzipped (&lt;150 KB target)
              </div>
            </div>
            <div className="border border-[var(--border)] bg-[var(--surface)] p-4">
              <div className="text-[10px] uppercase text-[var(--text-muted)]">
                Lighthouse /readable (Sample)
              </div>
              <div className="mt-1 text-xs font-medium text-[var(--amber)]">
                Perf {data?.sampleMetrics.lighthouseReadable.performance ?? 99} · A11y{" "}
                {data?.sampleMetrics.lighthouseReadable.accessibility ?? 100} · BP{" "}
                {data?.sampleMetrics.lighthouseReadable.bestPractices ?? 100} · SEO{" "}
                {data?.sampleMetrics.lighthouseReadable.seo ?? 100}
              </div>
            </div>
          </div>
        </section>

        {/* Engineering Endpoints */}
        <section>
          <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-[var(--amber)]">
            03 // MACHINE-READABLE ENDPOINTS
          </h2>
          <div className="space-y-2 border border-[var(--border)] bg-[var(--surface)] p-4 text-xs">
            <div>
              <span className="text-[var(--amber)]">GET</span>{" "}
              <a href="/api/me" className="underline">
                /api/me
              </a>{" "}
              — Clean JSON profile
            </div>
            <div>
              <span className="text-[var(--amber)]">GET</span>{" "}
              <a href="/api/telemetry" className="underline">
                /api/telemetry
              </a>{" "}
              — Live JSON telemetry snapshot
            </div>
            <div>
              <span className="text-[var(--amber)]">CURL</span>{" "}
              <code>curl -A &quot;curl/8.0&quot; http://localhost:3000/</code> — Returns ASCII business card
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
