"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  GraphEdge,
  GraphNode,
  NodeId,
  PORTFOLIO_CONTENT,
} from "@/data/content";
import { sound } from "@/lib/sound";

export type AutopsState = "idle" | "running" | "retry" | "ok";

interface AgentGraphProps {
  activeStep: number;
  resolvedNodes: Set<NodeId>;
  autopsState: AutopsState;
  selectedNode: NodeId | null;
  onSelectNode: (id: NodeId) => void;
}

const SIZE_CLASSES: Record<GraphNode["size"], string> = {
  lg: "min-w-[178px] max-w-[215px] px-4 py-3",
  md: "min-w-[152px] max-w-[186px] px-3.5 py-2.5",
  sm: "min-w-[126px] max-w-[162px] px-2.5 py-2",
};

export function AgentGraph({
  activeStep,
  resolvedNodes,
  autopsState,
  selectedNode,
  onSelectNode,
}: AgentGraphProps) {
  const { nodes, edges } = PORTFOLIO_CONTENT;
  const nodeMap = new Map<NodeId, GraphNode>(nodes.map((n) => [n.id, n]));

  return (
    <div className="relative flex-1 overflow-y-auto md:overflow-hidden">
      {/* DESKTOP INTERACTIVE GRAPH (md+) */}
      <div className="relative hidden h-full min-h-[430px] w-full md:block">
        {/* Custom SVG directed edge layer with arrowheads */}
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <marker
              id="arrow-base"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="3.5"
              markerHeight="3.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--border-strong)" />
            </marker>
            <marker
              id="arrow-amber"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="4"
              markerHeight="4"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--amber)" />
            </marker>
          </defs>

          {edges.map((edge: GraphEdge, idx: number) => {
            const from = nodeMap.get(edge.from);
            const to = nodeMap.get(edge.to);
            if (!from || !to) return null;

            const isEdgeActive = activeStep >= edge.order;
            const isCurrentEdge = activeStep === edge.order;

            // Offset start/end slightly toward target so arrowheads sit cleanly near node borders
            const dx = to.position.x - from.position.x;
            const dy = to.position.y - from.position.y;
            const len = Math.hypot(dx, dy) || 1;
            const sx = from.position.x + (dx / len) * 4.5;
            const sy = from.position.y + (dy / len) * 4.5;
            const ex = to.position.x - (dx / len) * 5.2;
            const ey = to.position.y - (dy / len) * 5.2;

            const midX = (sx + ex) / 2;
            const d = `M ${sx} ${sy} C ${midX} ${sy}, ${midX} ${ey}, ${ex} ${ey}`;

            return (
              <g key={`${edge.from}-${edge.to}-${idx}`}>
                {/* Invisible wider hit-target for subtle edge-cross tick */}
                <path
                  d={d}
                  fill="none"
                  stroke="transparent"
                  strokeWidth="2.4"
                  onMouseEnter={() => {
                    if (window.matchMedia("(hover: hover)").matches) {
                      sound.playEdgeCross();
                    }
                  }}
                />
                {/* Base directed edge */}
                <path
                  d={d}
                  fill="none"
                  stroke="var(--border-strong)"
                  strokeWidth="0.22"
                  strokeDasharray="0.7 0.7"
                  markerEnd="url(#arrow-base)"
                  className="pointer-events-none"
                />

                {/* Active amber data-flow path */}
                {isEdgeActive && (
                  <motion.path
                    d={d}
                    fill="none"
                    stroke="var(--amber)"
                    strokeWidth={isCurrentEdge ? "0.36" : "0.24"}
                    strokeOpacity={isCurrentEdge ? 0.95 : 0.55}
                    markerEnd="url(#arrow-amber)"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                  />
                )}

                {/* Travelling token dot when edge is currently firing */}
                {isCurrentEdge && (
                  <circle r="0.65" fill="var(--amber)">
                    <animateMotion dur="0.38s" repeatCount="1" path={d} />
                  </circle>
                )}
              </g>
            );
          })}
        </svg>

        {/* Positioned Node Cards */}
        {nodes.map((node, nodeIdx) => {
          const isResolved = resolvedNodes.has(node.id);
          const isSelected = selectedNode === node.id;
          const isAutopsRetry = node.id === "autops" && autopsState === "retry";
          const isAutopsRunning = node.id === "autops" && autopsState === "running";

          let statusLabel = isResolved ? "OK" : "WAIT";
          let statusColor = isResolved
            ? "text-[var(--amber)]"
            : "text-[var(--text-muted)]";
          let dotColor = isResolved
            ? "bg-[var(--amber)]"
            : "bg-[var(--border-strong)]";
          let borderClass = isSelected
            ? "z-20 border-[var(--amber)] bg-[var(--surface-elevated)] shadow-[0_0_24px_rgba(255,176,0,0.18)]"
            : isResolved
            ? "z-10 border-[var(--border-strong)] bg-[var(--surface)] hover:border-[var(--amber)]"
            : "z-10 border-[var(--border)] bg-[var(--surface)]/75 hover:border-[var(--text-muted)]";

          if (isAutopsRunning) {
            statusLabel = "RUN";
            statusColor = "text-[var(--amber)]";
            dotColor = "bg-[var(--amber)] animate-pulse";
            borderClass = "z-20 border-[var(--amber)] bg-[var(--surface)]";
          } else if (isAutopsRetry) {
            statusLabel = "RETRY";
            statusColor = "text-[#FF4B2B]";
            dotColor = "bg-[#FF4B2B] animate-ping";
            borderClass =
              "z-20 border-[#FF4B2B] bg-[var(--surface-elevated)] shadow-[0_0_20px_rgba(255,75,43,0.22)]";
          }

          return (
            <motion.button
              key={node.id}
              type="button"
              onMouseEnter={() => {
                if (window.matchMedia("(hover: hover)").matches) {
                  sound.playNodeHover(nodeIdx);
                }
              }}
              onClick={() => onSelectNode(node.id)}
              style={{
                left: `${node.position.x}%`,
                top: `${node.position.y}%`,
              }}
              initial={{ opacity: 0.45, scale: 0.96 }}
              animate={{
                opacity: isResolved || isAutopsRetry || isAutopsRunning ? 1 : 0.52,
                scale: isSelected ? 1.04 : 1,
              }}
              transition={{ duration: 0.2 }}
              className={`group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer border text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--amber)] ${SIZE_CLASSES[node.size]} ${borderClass}`}
            >
              {/* Node header */}
              <div className="mb-1 flex items-center justify-between gap-2 text-[10px] tracking-wider">
                <span className="text-[var(--text-muted)]">{node.code}</span>
                <span
                  className={`inline-flex items-center gap-1 uppercase font-medium ${statusColor}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
                  {statusLabel}
                </span>
              </div>

              {/* Node title */}
              <div
                className={`font-semibold tracking-tight text-[var(--text)] group-hover:text-[var(--amber)] ${
                  node.size === "lg"
                    ? "text-base"
                    : node.size === "md"
                    ? "text-sm"
                    : "text-xs"
                }`}
              >
                {node.label}
              </div>

              {/* Metric badge */}
              <div className="mt-1 inline-block whitespace-nowrap border border-[var(--border)] bg-[var(--bg)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]">
                {node.metricBadge}
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* MOBILE VERTICAL FLOW (<md) */}
      <div className="flex flex-col gap-3 p-4 md:hidden">
        <div className="relative pl-5">
          {/* Vertical pipeline spine */}
          <div
            className="absolute top-2 bottom-2 left-2 w-px bg-[var(--border-strong)]"
            aria-hidden="true"
          />

          <div className="flex flex-col gap-2.5">
            {nodes.map((node) => {
              const isResolved = resolvedNodes.has(node.id);
              const isSelected = selectedNode === node.id;
              const isAutopsRetry = node.id === "autops" && autopsState === "retry";

              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => onSelectNode(node.id)}
                  className={`relative flex w-full items-center justify-between gap-2 border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                    isAutopsRetry
                      ? "border-[#FF4B2B] bg-[var(--surface-elevated)]"
                      : isSelected
                      ? "border-[var(--amber)] bg-[var(--surface-elevated)]"
                      : isResolved
                      ? "border-[var(--border-strong)] bg-[var(--surface)]"
                      : "border-[var(--border)] bg-[var(--surface)]/70 opacity-60"
                  }`}
                >
                  {/* Spine dot */}
                  <span
                    className={`absolute -left-[17px] h-2.5 w-2.5 rounded-full border border-[var(--bg)] ${
                      isAutopsRetry
                        ? "bg-[#FF4B2B]"
                        : isResolved
                        ? "bg-[var(--amber)]"
                        : "bg-[var(--border-strong)]"
                    }`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="text-[10px] tracking-wider text-[var(--text-muted)]">
                      {node.code} · {isAutopsRetry ? "RETRY" : isResolved ? "OK" : "WAIT"}
                    </div>
                    <div className="text-sm font-semibold text-[var(--text)]">
                      {node.label}
                    </div>
                  </div>
                  <div className="shrink-0 whitespace-nowrap border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 text-[10px] text-[var(--amber)]">
                    {node.metricBadge}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
