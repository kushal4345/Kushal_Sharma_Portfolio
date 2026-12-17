import Link from "next/link";
import { PORTFOLIO_CONTENT } from "@/data/content";

export default function NotFound() {
  return (
    <main className="ops-grid flex min-h-screen flex-col items-center justify-center bg-[var(--bg)] px-4 text-center text-[var(--text)]">
      <div className="max-w-lg border border-[var(--border-strong)] bg-[var(--surface)] p-6">
        <div className="text-[10px] uppercase tracking-widest text-[#FF4B2B]">
          ERR_NODE_MISSING
        </div>
        <h1 className="mt-2 font-human text-3xl italic">
          404: node not found.
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">
          Unlike Kushal, who is easy to find:{" "}
          <a
            href={`mailto:${PORTFOLIO_CONTENT.profile.email}`}
            className="font-semibold text-[var(--amber)] underline underline-offset-4"
          >
            {PORTFOLIO_CONTENT.profile.email}
          </a>
        </p>

        <div className="mt-5 flex flex-wrap justify-center gap-2 text-xs">
          <Link
            href="/"
            className="border border-[var(--amber)] bg-[var(--amber-dim)] px-3 py-1.5 font-medium text-[var(--amber)] hover:bg-[var(--amber)] hover:text-[#0B0B0A]"
          >
            ← Return to Control Room
          </Link>
          <Link
            href="/readable"
            className="border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-1.5 hover:border-[var(--amber)]"
          >
            Readable Brief
          </Link>
        </div>
      </div>
    </main>
  );
}
