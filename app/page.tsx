"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Sun, Moon, Volume2, VolumeX, Plus, Trash2 } from "lucide-react";
import {
  evaluateDonutTree,
  evaluateLayerPrecedence,
  generateScopeCode,
  type ScopeConfig,
  type ScopeMode,
} from "@/lib/scopeEngine";
import { BUILTIN_SCOPES } from "@/lib/presets";
import { soundEngine } from "@/lib/renderjoy/sound-engine";
import { ScopeLabLogo } from "@/components/ScopeLabLogo";
import { SpatialScopeStage } from "@/components/renderjet/SpatialScopeStage";
import { LayerCascadeStack } from "@/components/LayerCascadeStack";
import { ScopeCodeExport } from "@/components/ScopeCodeExport";

const API_BASE = "http://127.0.0.1:8114";

const MODE_TABS: { id: ScopeMode; label: string }[] = [
  { id: "donut", label: "@scope Donut" },
  { id: "layer", label: "@layer Cascade" },
  { id: "audit", label: "Subtree Isolation" },
];

export default function ScopeLabPage() {
  const [dark, setDark] = useState(false);
  const [audioOn, setAudioOn] = useState(true);
  const [presets, setPresets] = useState<ScopeConfig[]>(BUILTIN_SCOPES);
  const [config, setConfig] = useState<ScopeConfig>(BUILTIN_SCOPES[0]);
  const [apiStatus, setApiStatus] = useState<"online" | "local">("local");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  useEffect(() => {
    soundEngine.enabled = audioOn;
  }, [audioOn]);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/api/scopes`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data) && data.length > 0) {
          setPresets(data);
          setApiStatus("online");
        }
      })
      .catch(() => {
        if (active) setApiStatus("local");
      });
    return () => {
      active = false;
    };
  }, []);

  const treeEval = useMemo(() => evaluateDonutTree(config), [config]);
  const layers = useMemo(() => evaluateLayerPrecedence(config), [config]);
  const codeBundle = useMemo(() => generateScopeCode(config), [config]);

  const saveScopePreset = async () => {
    soundEngine.play("match");
    const custom: ScopeConfig = {
      ...config,
      id: `custom-${Date.now()}`,
      name: `${config.name} Copy`,
    };
    setPresets((prev) => [custom, ...prev]);
    try {
      const res = await fetch(`${API_BASE}/api/scopes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(custom),
      });
      if (res.ok) setApiStatus("online");
    } catch {
      // local fallback
    }
  };

  const deleteScopePreset = async (id: string) => {
    soundEngine.play("toggle");
    setPresets((prev) => prev.filter((p) => p.id !== id));
    try {
      await fetch(`${API_BASE}/api/scopes/${id}`, { method: "DELETE" });
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Nordic Slate Navbar */}
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--surface)]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <ScopeLabLogo size={36} />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold tracking-tight">
                  ScopeLab
                </span>
                <span className="apple-mono rounded-full bg-amber-500/12 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                  TS · @scope / @layer
                </span>
              </div>
              <p className="text-[11px] text-[var(--ink-muted)]">
                Donut scoping · Cascade layers · Subtree isolation
              </p>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface-muted)] p-1">
            {MODE_TABS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  soundEngine.play("click");
                  const match = presets.find((p) => p.mode === m.id);
                  if (match) setConfig(match);
                  else setConfig((c) => ({ ...c, mode: m.id }));
                }}
                className={`rounded-full px-3.5 py-1 text-xs font-medium transition ${
                  config.mode === m.id
                    ? "bg-[#0F172A] text-white dark:bg-amber-500 dark:text-slate-950"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-1 text-[11px] font-medium">
              <span
                className={`h-2 w-2 rounded-full ${
                  apiStatus === "online" ? "bg-emerald-500" : "bg-amber-400"
                }`}
              />
              FastAPI {apiStatus}
            </span>

            <button
              type="button"
              onClick={() => setAudioOn((v) => !v)}
              aria-label="Toggle audio"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] transition hover:bg-[var(--surface-muted)]"
            >
              {audioOn ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.play("toggle");
                setDark((v) => !v);
              }}
              aria-label="Toggle theme"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] transition hover:bg-[var(--surface-muted)]"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Studio Workspace */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left 7 Cols: RenderJet DOM Donut Stage + Code Export */}
          <div className="space-y-6 lg:col-span-7">
            <SpatialScopeStage
              config={config}
              nodes={treeEval.nodes}
              leakCount={treeEval.leakCount}
              protectedCount={treeEval.protectedCount}
            />
            <ScopeCodeExport bundle={codeBundle} />
          </div>

          {/* Right 5 Cols: Scope Controls, Layer Priority Stack & Presets */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold tracking-tight">
                    Scope &amp; Layer Boundaries
                  </h2>
                  <p className="text-xs text-[var(--ink-muted)]">
                    Configure upper/lower donut bounds and cascade layer
                  </p>
                </div>
                <button
                  type="button"
                  onClick={saveScopePreset}
                  className="inline-flex items-center gap-1 rounded-full bg-[#0F172A] px-3.5 py-1.5 text-xs font-medium text-white transition hover:opacity-90 dark:bg-amber-500 dark:text-slate-950"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Save
                </button>
              </div>

              <div className="mt-4 space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-medium text-[var(--ink-muted)]">
                      Root (@scope)
                    </label>
                    <input
                      type="text"
                      value={config.rootSelector}
                      onChange={(e) =>
                        setConfig((c) => ({ ...c, rootSelector: e.target.value }))
                      }
                      className="apple-mono mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/60 px-3 py-1.5 text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-[var(--ink-muted)]">
                      Donut Limit (to)
                    </label>
                    <input
                      type="text"
                      value={config.limitSelector}
                      onChange={(e) =>
                        setConfig((c) => ({ ...c, limitSelector: e.target.value }))
                      }
                      className="apple-mono mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/60 px-3 py-1.5 text-xs outline-none"
                    />
                  </div>
                </div>

                <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/50 px-3.5 py-2.5">
                  <span className="apple-mono font-medium">
                    Enable lower donut limit (to)
                  </span>
                  <input
                    type="checkbox"
                    checked={config.enableDonutLimit}
                    onChange={(e) => {
                      soundEngine.play("toggle");
                      setConfig((c) => ({
                        ...c,
                        enableDonutLimit: e.target.checked,
                      }));
                    }}
                    className="h-4 w-4 accent-[#D97706]"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/50 px-3.5 py-2.5">
                  <span className="apple-mono font-medium">
                    Wrap inside @layer {config.activeLayer}
                  </span>
                  <input
                    type="checkbox"
                    checked={config.useCascadeLayer}
                    onChange={(e) => {
                      soundEngine.play("toggle");
                      setConfig((c) => ({
                        ...c,
                        useCascadeLayer: e.target.checked,
                      }));
                    }}
                    className="h-4 w-4 accent-[#0891B2]"
                  />
                </label>
              </div>
            </div>

            <LayerCascadeStack layers={layers} activeLayer={config.activeLayer} />

            {/* Saved Presets */}
            <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
              <h3 className="text-sm font-semibold tracking-tight">
                Scope Presets
              </h3>
              <div className="mt-3 space-y-2">
                {presets.map((p) => (
                  <div
                    key={p.id}
                    className={`flex items-center justify-between rounded-2xl border px-3.5 py-2.5 text-xs transition ${
                      config.id === p.id
                        ? "border-amber-500 bg-amber-500/10 font-semibold"
                        : "border-[var(--border)] hover:bg-[var(--surface-muted)]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.play("click");
                        setConfig(p);
                      }}
                      className="flex-1 text-left"
                    >
                      <span>{p.name}</span>
                      <span className="apple-mono ml-2 text-[10px] text-[var(--ink-muted)]">
                        {p.rootSelector}
                      </span>
                    </button>
                    {p.id.startsWith("custom-") && (
                      <button
                        type="button"
                        onClick={() => deleteScopePreset(p.id)}
                        aria-label={`Delete ${p.name}`}
                        className="ml-2 text-[var(--ink-muted)] hover:text-rose-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Multi-Column Footer with Oversized Animated Brand Wordmark */}
      <footer className="mt-10 border-t border-[var(--border)] bg-[var(--surface)] pt-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-2 gap-8 pb-8 sm:grid-cols-4">
            <div className="col-span-2 sm:col-span-1">
              <div className="flex items-center gap-2.5 font-semibold">
                <ScopeLabLogo size={28} />
                ScopeLab
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[var(--ink-muted)]">
                TypeScript studio for CSS{" "}
                <code className="apple-mono">@scope</code> donut boundaries and{" "}
                <code className="apple-mono">@layer</code> cascade priority.
              </p>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Primitives
              </h4>
              <ul className="mt-3 space-y-2 text-xs">
                <li>@scope (.root) to (.limit)</li>
                <li>:scope selector</li>
                <li>@layer cascade order</li>
                <li>Unlayered priority</li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Packages
              </h4>
              <ul className="mt-3 space-y-2 text-xs">
                <li>RenderJet DOM Stage</li>
                <li>RenderJoy Audio</li>
                <li>FastAPI Scope API</li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Stack
              </h4>
              <ul className="mt-3 space-y-2 text-xs">
                <li>Next.js 15 + TypeScript</li>
                <li>SF Pro Typography</li>
                <li>MIT Open Source</li>
              </ul>
            </div>
          </div>

          <div className="overflow-hidden border-t border-[var(--border)] pt-6 text-center">
            <div className="scope-wordmark select-none text-[clamp(3.2rem,14vw,10.5rem)] font-black leading-[0.88] tracking-tighter">
              SCOPELAB
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
