"use client";

import React, { useState } from "react";
import { Check, Copy, Code2 } from "lucide-react";
import { soundEngine } from "@/lib/renderjoy/sound-engine";

export function ScopeCodeExport({
  bundle,
}: {
  bundle: { css: string; react: string; tailwind: string };
}) {
  const [tab, setTab] = useState<"css" | "react" | "tailwind">("css");
  const [copied, setCopied] = useState(false);

  const activeCode = bundle[tab];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeCode);
      soundEngine.play("copy");
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Code2 className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          <h3 className="text-sm font-semibold tracking-tight">
            Zero-Runtime @scope &amp; @layer Export
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-full border border-[var(--border)] bg-[var(--surface-muted)] p-1">
            {(["css", "react", "tailwind"] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  soundEngine.play("click");
                  setTab(key);
                }}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  tab === key
                    ? "bg-[#0F172A] text-white dark:bg-amber-500 dark:text-slate-950"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                {key === "css" ? "Native CSS" : key === "react" ? "React JSX" : "Tailwind v4"}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium transition hover:bg-[var(--surface-muted)]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-500" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy
              </>
            )}
          </button>
        </div>
      </div>

      <pre className="apple-mono mt-4 max-h-64 overflow-auto rounded-2xl border border-[var(--border)] bg-[#0F172A] p-4 text-xs leading-relaxed text-amber-50">
        <code>{activeCode}</code>
      </pre>
    </div>
  );
}
