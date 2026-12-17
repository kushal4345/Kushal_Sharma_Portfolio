"use client";

import React, { useState } from "react";
import { PORTFOLIO_CONTENT } from "@/data/content";

export function SkillsDependencyGraph() {
  const [hoveredSkill, setHoveredSkill] = useState<string | null>(null);

  const allItems = PORTFOLIO_CONTENT.skills.flatMap((layer) => layer.items);
  const itemMap = new Map(allItems.map((item) => [item.name, item]));

  const isRelated = (skillName: string): "active" | "upstream" | "downstream" | "dim" | "normal" => {
    if (!hoveredSkill) return "normal";
    if (skillName === hoveredSkill) return "active";

    const hoveredItem = itemMap.get(hoveredSkill);
    if (hoveredItem?.dependsOn?.includes(skillName)) return "upstream";

    const candidate = itemMap.get(skillName);
    if (candidate?.dependsOn?.includes(hoveredSkill)) return "downstream";

    return "dim";
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
        <span>DEPENDENCY GRAPH BY LAYER</span>
        <span>
          {hoveredSkill
            ? `Tracing: ${hoveredSkill} (upstream ← / → downstream)`
            : "Hover any node to trace dependencies"}
        </span>
      </div>

      <div className="space-y-2.5">
        {PORTFOLIO_CONTENT.skills.map((layer) => (
          <div
            key={layer.layer}
            className="border border-[var(--border)] bg-[var(--bg)] p-2.5"
          >
            <div className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-[var(--amber)]">
              {layer.layer}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {layer.items.map((item) => {
                const rel = isRelated(item.name);
                let styleClass =
                  "border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text)]";
                if (rel === "active") {
                  styleClass =
                    "border-[var(--amber)] bg-[var(--amber)] text-[#0B0B0A] font-semibold";
                } else if (rel === "upstream" || rel === "downstream") {
                  styleClass =
                    "border-[var(--amber)] bg-[var(--amber-dim)] text-[var(--amber)]";
                } else if (rel === "dim") {
                  styleClass =
                    "border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] opacity-45";
                }

                return (
                  <button
                    key={item.name}
                    type="button"
                    onMouseEnter={() => setHoveredSkill(item.name)}
                    onMouseLeave={() => setHoveredSkill(null)}
                    onFocus={() => setHoveredSkill(item.name)}
                    onBlur={() => setHoveredSkill(null)}
                    className={`cursor-default border px-2 py-1 text-[11px] transition-colors ${styleClass}`}
                    title={
                      item.dependsOn?.length
                        ? `Depends on: ${item.dependsOn.join(", ")}`
                        : "Foundational layer"
                    }
                  >
                    {item.name}
                    {item.dependsOn && item.dependsOn.length > 0 && (
                      <span className="ml-1 text-[9px] opacity-70">
                        ← {item.dependsOn.join("+")}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
