"use client";

import React, { useEffect, useState } from "react";
import { sound } from "@/lib/sound";

export function ReadableSoundBar() {
  const [enabled, setEnabled] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    setEnabled(sound.loadPreference());
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / max));
      setScrollPct(Math.round(ratio * 100));
      sound.playScrollTick(ratio);
    };

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("a[download], a[href^='mailto:']")) {
        sound.playKaChunk();
      } else if (target?.closest("article")) {
        sound.playNodeClick();
      }
    };

    const onMouseOver = (e: MouseEvent) => {
      if (!window.matchMedia("(hover: hover)").matches) return;
      const target = e.target as HTMLElement | null;
      const card = target?.closest("article");
      if (card && e.relatedTarget && !card.contains(e.relatedTarget as Node)) {
        sound.playNodeHover(Math.floor(Math.random() * 9));
      }
    };

    const unlockOnGesture = () => {
      void sound.unlock();
    };

    window.addEventListener("touchstart", unlockOnGesture, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("click", onClick);
    document.addEventListener("mouseover", onMouseOver);
    return () => {
      window.removeEventListener("touchstart", unlockOnGesture);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onClick);
      document.removeEventListener("mouseover", onMouseOver);
    };
  }, []);

  const toggle = () => {
    const next = !enabled;
    setEnabled(next);
    sound.setEnabled(next);
    if (next) {
      void sound.unlock().then(() => sound.playBoot());
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={toggle}
        aria-pressed={enabled}
        className={`cursor-pointer border px-2.5 py-1 text-[11px] transition-colors ${
          enabled
            ? "border-[var(--amber)] bg-[var(--amber-dim)] text-[var(--amber)]"
            : "border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text-muted)] hover:border-[var(--amber)] hover:text-[var(--text)]"
        }`}
        title="Toggle synthesized scroll & card sound effects"
      >
        {enabled ? "[ sound: on ]" : "[ sound: off ]"}
      </button>

      {/* Top reading-progress hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-30 h-[2px] bg-[var(--amber)] transition-[width] duration-75"
        style={{ width: `${scrollPct}%` }}
      />
    </>
  );
}
