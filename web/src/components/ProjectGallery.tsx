"use client";

import React, { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ProjectScreenshot } from "@/data/content";
import { sound } from "@/lib/sound";

interface ProjectGalleryProps {
  projectTitle: string;
  screenshots: ProjectScreenshot[];
  compact?: boolean;
}

export function ProjectGallery({
  projectTitle,
  screenshots,
  compact = false,
}: ProjectGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const count = screenshots.length;
  const active = screenshots[activeIndex] ?? screenshots[0];

  const goPrev = useCallback(() => {
    sound.playMechanicalKey();
    setActiveIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  const goNext = useCallback(() => {
    sound.playMechanicalKey();
    setActiveIndex((prev) => (prev + 1) % count);
  }, [count]);

  const openLightbox = () => {
    sound.playAskOpen();
    setLightboxOpen(true);
  };

  const closeLightbox = useCallback(() => {
    sound.playClosePop();
    setLightboxOpen(false);
  }, []);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        closeLightbox();
      } else if (e.key === "ArrowLeft") {
        goPrev();
      } else if (e.key === "ArrowRight") {
        goNext();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [lightboxOpen, closeLightbox, goPrev, goNext]);

  if (!active || count === 0) return null;

  const idxLabel = `${String(activeIndex + 1).padStart(2, "0")} / ${String(
    count
  ).padStart(2, "0")}`;

  return (
    <div className="space-y-2.5">
      {/* Main Ops-Room Viewport Frame */}
      <div className="overflow-hidden border border-[var(--border-strong)] bg-[var(--bg)] shadow-sm">
        {/* Terminal Frame Header Bar */}
        <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[10px] tracking-widest">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex shrink-0 items-center gap-1" aria-hidden="true">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--border-strong)]" />
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--border-strong)]" />
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--amber)]" />
            </span>
            <span className="truncate uppercase text-[var(--text-muted)]">
              {active.label}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="font-mono text-[var(--amber)]">{idxLabel}</span>
            <button
              type="button"
              onClick={openLightbox}
              className="cursor-pointer border border-[var(--border-strong)] bg-[var(--bg)] px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-[var(--text)] transition-colors hover:border-[var(--amber)] hover:text-[var(--amber)]"
              title="Open fullscreen screenshot viewer"
            >
              Expand ↗
            </button>
          </div>
        </div>

        {/* Image Stage with Prev / Next Controls */}
        <div
          className={`group relative overflow-hidden bg-[#0B0B0A] ${
            compact ? "aspect-[16/9]" : "aspect-[16/9] sm:aspect-[16/9]"
          }`}
        >
          <AnimatePresence mode="wait">
            <motion.button
              key={active.src}
              type="button"
              onClick={openLightbox}
              initial={{ opacity: 0.25, scale: 1.01 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0.25, scale: 0.99 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="relative block h-full w-full cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--amber)]"
              aria-label={`Inspect ${projectTitle} screenshot: ${active.label}`}
            >
              <img
                src={active.src}
                alt={`${projectTitle} — ${active.label}: ${active.caption}`}
                loading="lazy"
                className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.01]"
              />
            </motion.button>
          </AnimatePresence>

          {count > 1 && (
            <>
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous screenshot"
                className="absolute top-1/2 left-2 -translate-y-1/2 cursor-pointer border border-[#3D3A33] bg-[#0B0B0A]/80 px-2 py-1 text-xs text-[#EDE8DC] opacity-90 backdrop-blur-xs transition-all hover:border-[#FFB000] hover:text-[#FFB000] sm:opacity-0 sm:group-hover:opacity-100"
              >
                ←
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next screenshot"
                className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer border border-[#3D3A33] bg-[#0B0B0A]/80 px-2 py-1 text-xs text-[#EDE8DC] opacity-90 backdrop-blur-xs transition-all hover:border-[#FFB000] hover:text-[#FFB000] sm:opacity-0 sm:group-hover:opacity-100"
              >
                →
              </button>
            </>
          )}
        </div>

        {/* Caption Bar */}
        <div className="flex flex-col gap-0.5 border-t border-[var(--border)] bg-[var(--surface)] px-3 py-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
          <p className="text-[11px] leading-relaxed text-[var(--text)]">
            <span className="mr-1.5 font-semibold text-[var(--amber)]">
              [{String(activeIndex + 1).padStart(2, "0")}]
            </span>
            {active.caption}
          </p>
          <span className="hidden shrink-0 text-[10px] text-[var(--text-muted)] sm:inline">
            Click image to inspect
          </span>
        </div>
      </div>

      {/* Interactive Thumbnail Strip */}
      {count > 1 && (
        <div
          className={`grid gap-2 ${
            count === 2
              ? "grid-cols-2"
              : count === 3
              ? "grid-cols-3"
              : count === 4
              ? "grid-cols-2 sm:grid-cols-4"
              : "grid-cols-4 sm:grid-cols-5"
          }`}
          role="tablist"
          aria-label={`${projectTitle} screenshots`}
        >
          {screenshots.map((shot, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={shot.src}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onMouseEnter={() => {
                  if (window.matchMedia("(hover: hover)").matches) {
                    sound.playNodeHover(idx);
                  }
                }}
                onClick={() => {
                  if (idx !== activeIndex) {
                    sound.playMechanicalKey();
                    setActiveIndex(idx);
                  }
                }}
                className={`group/thumb relative cursor-pointer overflow-hidden border bg-[#0B0B0A] text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--amber)] ${
                  isSelected
                    ? "border-[var(--amber)] shadow-[0_0_0_1px_var(--amber)]"
                    : "border-[var(--border)] opacity-60 hover:border-[var(--border-strong)] hover:opacity-100"
                }`}
                title={shot.label}
              >
                <div className="aspect-[16/9] w-full overflow-hidden">
                  <img
                    src={shot.src}
                    alt={shot.label}
                    loading="lazy"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div
                  className={`truncate px-1.5 py-0.5 text-[9px] uppercase tracking-wider ${
                    isSelected
                      ? "bg-[var(--amber)] font-semibold text-[#0B0B0A]"
                      : "bg-[var(--surface)] text-[var(--text-muted)]"
                  }`}
                >
                  {String(idx + 1).padStart(2, "0")} · {shot.label}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Fullscreen Lightbox Modal */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            key="lightbox-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={`${projectTitle} screenshot viewer`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={closeLightbox}
            className="fixed inset-0 z-[70] flex flex-col justify-between bg-[#0B0B0A]/94 p-4 backdrop-blur-sm md:p-6"
          >
            {/* Top Bar */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 border-b border-[#2A2823] pb-3 text-xs text-[#EDE8DC]"
            >
              <div className="min-w-0">
                <div className="text-[10px] uppercase tracking-widest text-[#FFB000]">
                  {projectTitle} // {idxLabel}
                </div>
                <div className="truncate font-human text-xl italic">
                  {active.label}
                </div>
              </div>
              <button
                type="button"
                onClick={closeLightbox}
                className="shrink-0 cursor-pointer border border-[#3D3A33] bg-[#141412] px-3 py-1 text-[11px] text-[#EDE8DC] transition-colors hover:border-[#FFB000] hover:text-[#FFB000]"
              >
                ESC / CLOSE
              </button>
            </div>

            {/* Center Full Image */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative mx-auto my-4 flex min-h-0 w-full max-w-6xl flex-1 items-center justify-center"
            >
              <AnimatePresence mode="wait">
                <motion.img
                  key={`lb-${active.src}`}
                  src={active.src}
                  alt={`${projectTitle} — ${active.label}: ${active.caption}`}
                  initial={{ opacity: 0.25, scale: 0.985 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.25, scale: 0.985 }}
                  transition={{ duration: 0.18 }}
                  className="max-h-full max-w-full border border-[#2A2823] object-contain shadow-2xl"
                />
              </AnimatePresence>

              {count > 1 && (
                <>
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous screenshot"
                    className="absolute left-2 cursor-pointer border border-[#3D3A33] bg-[#141412]/90 px-3 py-2 text-sm text-[#EDE8DC] transition-colors hover:border-[#FFB000] hover:text-[#FFB000]"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next screenshot"
                    className="absolute right-2 cursor-pointer border border-[#3D3A33] bg-[#141412]/90 px-3 py-2 text-sm text-[#EDE8DC] transition-colors hover:border-[#FFB000] hover:text-[#FFB000]"
                  >
                    →
                  </button>
                </>
              )}
            </div>

            {/* Bottom Caption + Hint */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="mx-auto flex w-full max-w-6xl flex-col gap-1 border-t border-[#2A2823] pt-3 text-xs text-[#EDE8DC] sm:flex-row sm:items-center sm:justify-between"
            >
              <p className="text-[#EDE8DC]">{active.caption}</p>
              <span className="shrink-0 text-[10px] uppercase tracking-widest text-[#9A9488]">
                ← / → Navigate · ESC Close
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
