"use client";

import React from "react";
import { useTheme } from "./ThemeProvider";

export function ThemeToggleButton() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="cursor-pointer border border-[var(--border-strong)] bg-[var(--surface)] px-2.5 py-1 text-[11px] text-[var(--text)] transition-colors hover:border-[var(--amber)] hover:text-[var(--amber)]"
    >
      {theme === "light" ? "OPERATIONS ROOM" : "PAPER MODE"}
    </button>
  );
}
