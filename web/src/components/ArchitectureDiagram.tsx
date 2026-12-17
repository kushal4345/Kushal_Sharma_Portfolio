"use client";

import React from "react";
import { ProjectCaseFile } from "@/data/content";

interface ArchitectureDiagramProps {
  nodes: ProjectCaseFile["architectureNodes"];
  edges: ProjectCaseFile["architectureEdges"];
}

export function ArchitectureDiagram({ nodes, edges }: ArchitectureDiagramProps) {
  return (
    <div className="border border-[var(--border)] bg-[var(--bg)] p-3">
      <div className="mb-2 text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
        SYSTEM TOPOLOGY ({nodes.length} COMPONENTS)
      </div>

      {/* Horizontal flow on sm+, vertical stack on mobile */}
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        {nodes.map((node, index) => {
          const outgoingEdge = edges.find((e) => e.from === node.id);
          return (
            <React.Fragment key={node.id}>
              <div className="min-w-[110px] flex-1 border border-[var(--border-strong)] bg-[var(--surface)] px-2.5 py-2">
                <div className="text-[11px] font-semibold text-[var(--text)]">
                  {node.label}
                </div>
                <div className="mt-0.5 text-[10px] text-[var(--text-muted)]">
                  {node.role}
                </div>
              </div>

              {index < nodes.length - 1 && (
                <div className="flex items-center justify-center gap-1 px-1 text-[10px] text-[var(--amber)] sm:flex-col">
                  <span aria-hidden="true" className="hidden sm:inline">
                    →
                  </span>
                  <span aria-hidden="true" className="sm:hidden">
                    ↓
                  </span>
                  {outgoingEdge?.label && (
                    <span className="whitespace-nowrap text-[9px] text-[var(--text-muted)]">
                      {outgoingEdge.label}
                    </span>
                  )}
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
