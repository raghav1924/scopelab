"use client";

import React from "react";
import type { LayerPriorityItem } from "@/lib/scopeEngine";

export function LayerCascadeStack({
  layers,
  activeLayer,
}: {
  layers: LayerPriorityItem[];
  activeLayer: string;
}) {
  return (
    <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold tracking-tight">
            @layer Cascade Priority Stack
          </h3>
          <p className="text-xs text-[var(--ink-muted)]">
            Later declared layers override earlier layers regardless of specificity
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-2">
        {layers
          .slice()
          .reverse()
          .map((item) => {
            const isSelected = item.name === activeLayer;
            return (
              <div
                key={item.name}
                className={`flex items-center justify-between rounded-2xl border px-3.5 py-2 text-xs ${
                  item.isUnlayered
                    ? "border-dashed border-rose-400/70 bg-rose-500/5"
                    : isSelected
                      ? "border-amber-500 bg-amber-500/12 font-semibold"
                      : "border-[var(--border)] bg-[var(--surface-muted)]/50"
                }`}
              >
                <span className="apple-mono">
                  #{item.rank} {item.isUnlayered ? item.name : `@layer ${item.name}`}
                </span>
                <span className="apple-mono text-[10px] text-[var(--ink-muted)]">
                  {item.isUnlayered
                    ? "Beats all @layers"
                    : isSelected
                      ? "Active target"
                      : "Layered"}
                </span>
              </div>
            );
          })}
      </div>
    </div>
  );
}
