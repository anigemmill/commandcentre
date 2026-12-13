"use client";

import { useEffect, useRef, useState } from "react";
import { periods, type Period } from "@/lib/preview/sample";
import { EvidenceBadge } from "./evidence";

function SessionsChart({ period }: { period: Period }) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 600, h: 220 });
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const p = periods[period];
  const { w: W, h: H } = size;
  const ml = 46, mr = 16, mt = 14, mb = 28;
  const max = Math.max(...p.actual, p.target) * 1.12;
  const n = p.actual.length;
  const x = (i: number) => ml + (n === 1 ? 0 : (i * (W - ml - mr)) / (n - 1));
  const y = (v: number) => mt + (H - mt - mb) * (1 - v / max);
  const ticks = [0, max / 2, max].map((v) => Math.round(v / 1000) * 1000);
  const line = p.actual.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join("");
  const area = `${line}L${x(n - 1)},${y(0)}L${x(0)},${y(0)}Z`;
  return (
    <div ref={box} className="relative h-56" role="img" aria-label={`Website sessions ${p.label.toLowerCase()}: ${p.actual.map((v, i) => `${p.xs[i]} ${v.toLocaleString("en-NZ")}`).join(", ")}; target ${p.target.toLocaleString("en-NZ")}`}>
      <svg className="absolute inset-0 size-full" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={ml} x2={W - mr} y1={y(t)} y2={y(t)} stroke="var(--color-border)" />
            <text x={ml - 8} y={y(t) + 4} textAnchor="end" fontSize="12" fill="var(--color-text-muted)" className="num">
              {t >= 1000 ? `${t / 1000}k` : t}
            </text>
          </g>
        ))}
        <path d={area} fill="var(--color-accent-soft)" />
        <path d={line} fill="none" stroke="var(--color-action)" strokeWidth="2.5" />
        <line x1={ml} x2={W - mr} y1={y(p.target)} y2={y(p.target)} stroke="var(--color-text)" strokeDasharray="5 4" />
        <text x={ml + 6} y={y(p.target) - 6} textAnchor="start" fontSize="12" fill="var(--color-text)" style={{ paintOrder: "stroke", stroke: "var(--color-surface)", strokeWidth: 4 }}>
          Target
        </text>
        {p.actual.map((v, i) => (
          <g key={i}>
            <circle cx={x(i)} cy={y(v)} r="3.5" fill="var(--color-action)" />
            <text x={x(i)} y={H - 8} textAnchor="middle" fontSize="12" fill="var(--color-text-muted)">
              {W < 420 && i % 2 ? "" : p.xs[i]}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export function PerformanceOverview() {
  const [period, setPeriod] = useState<Period>("month");
  const p = periods[period];
  return (
    <section aria-labelledby="perf-heading" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 id="perf-heading" className="font-display text-3xl font-semibold tracking-tight">
          Good morning, Aroha
        </h1>
        <div role="group" aria-label="Period" className="inline-flex overflow-hidden rounded-lg border border-[var(--color-border-control)]">
          {(Object.keys(periods) as Period[]).map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={k === period}
              onClick={() => setPeriod(k)}
              className={`px-3 py-1.5 text-sm ${k === period ? "bg-[var(--color-action)] text-[var(--color-on-action)]" : ""}`}
            >
              {periods[k].label}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          [p.overdue, "Overdue tasks"],
          [p.approvals, "Approvals waiting"],
          [p.due, `Due ${p.label.toLowerCase()}`],
        ].map(([n, label]) => (
          <div key={String(label)} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-raised)] px-4 py-3">
            <p className="font-display text-3xl font-semibold">{n}</p>
            <p className="text-sm text-[var(--color-text-muted)]">{label}</p>
          </div>
        ))}
      </div>
      <div className="panel">
        <h2 className="font-display text-base font-semibold">Website sessions vs target</h2>
        <div className="mt-1 flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <span className="num text-3xl">{p.total}</span>
          <span className="num text-[var(--color-success)]">▲ {p.change}</span>
          <EvidenceBadge kind="platform_reported" />
        </div>
        <SessionsChart period={period} />
        <p className="text-xs text-[var(--color-text-muted)]">Source: Google Analytics 4 · {p.label} · updated 07:40 · sample figures</p>
      </div>
    </section>
  );
}
