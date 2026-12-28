"use client";

import React, { useRef, useState } from "react";
import { Sparkles, Shield, AlertTriangle, CheckCircle2 } from "lucide-react";
import type { DomNodeEvaluation, ScopeConfig } from "@/lib/scopeEngine";

interface SpatialScopeStageProps {
  config: ScopeConfig;
  nodes: DomNodeEvaluation[];
  leakCount: number;
  protectedCount: number;
}

export function SpatialScopeStage({
  config,
  nodes,
  leakCount,
  protectedCount,
}: SpatialScopeStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [pointer, setPointer] = useState({ x: 50, y: 40 });
  const [compareLegacy, setCompareLegacy] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    setPointer({
      x: Math.round(((e.clientX - rect.left) / rect.width) * 100),
      y: Math.round(((e.clientY - rect.top) / rect.height) * 100),
    });
  };

  return (
    <div
      ref={stageRef}
      onMouseMove={handleMouseMove}
      className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(480px circle at ${pointer.x}% ${pointer.y}%, rgba(217,119,6,0.08), transparent 65%)`,
        }}
      />

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
              <Sparkles className="h-3 w-3" />
              RenderJet DOM Donut Stage
            </span>
            <span className="apple-mono text-[11px] text-[var(--ink-muted)]">
              @scope ({config.rootSelector})
              {config.enableDonutLimit ? ` to (${config.limitSelector})` : ""}
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">
            {config.name}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setCompareLegacy((v) => !v)}
          className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
            compareLegacy
              ? "border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300"
              : "border-[var(--border)] bg-[var(--surface-muted)] hover:opacity-90"
          }`}
        >
          {compareLegacy ? "Showing Legacy Leak" : "Compare Legacy Selector"}
        </button>
      </div>

      {/* Summary Badges */}
      <div className="relative z-10 mt-4 flex flex-wrap items-center gap-2.5 text-xs">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-3 py-1 font-medium text-emerald-700 dark:text-emerald-300">
          <Shield className="h-3.5 w-3.5" />
          {protectedCount} nested nodes shielded by donut boundary
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/12 px-3 py-1 font-medium text-amber-700 dark:text-amber-300">
          <AlertTriangle className="h-3.5 w-3.5" />
          {leakCount} nodes would leak in legacy CSS
        </span>
      </div>

      {/* Interactive Nested DOM Tree */}
      <div className="relative z-10 mt-4 space-y-2 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/60 p-4">
        {nodes.map((node) => {
          const isMatched = compareLegacy ? node.inLegacyDescendant : node.inDonutScope;
          const isLeaking = compareLegacy && node.leakedByLegacy;

          return (
            <div
              key={node.id}
              style={{ marginLeft: `${node.depth * 24}px` }}
              className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs transition ${
                node.isLimitBoundary
                  ? "border-cyan-500/60 bg-cyan-500/10"
                  : isLeaking
                    ? "border-rose-500 bg-rose-500/10"
                    : isMatched
                      ? "border-amber-500 bg-amber-500/12"
                      : "border-[var(--border)] bg-[var(--surface)]"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="apple-mono font-semibold">{node.selector}</span>
                {node.isLimitBoundary && (
                  <span className="rounded-full bg-cyan-500/20 px-2 py-0.5 text-[10px] font-semibold text-cyan-800 dark:text-cyan-200">
                    DONUT LIMIT (to)
                  </span>
                )}
              </div>

              <div>
                {node.isLimitBoundary ? (
                  <span className="apple-mono text-[10px] text-cyan-700 dark:text-cyan-300">
                    Stops cascade
                  </span>
                ) : isLeaking ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Style Leak!
                  </span>
                ) : isMatched ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Scoped In
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                    <Shield className="h-3.5 w-3.5" />
                    Shielded
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
