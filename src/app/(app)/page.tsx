import Link from "next/link";
import { PerformanceOverview } from "@/components/home/performance";
import { Recommendations } from "@/components/home/recommendations";
import { contentCalendar, objectives } from "@/lib/preview/sample";

export default function HomePage() {
  return (
    <div className="flex flex-col gap-6">
      <PerformanceOverview />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Recommendations />
        <div className="flex flex-col gap-6">
          <section aria-labelledby="obj-heading" className="panel flex flex-col gap-4">
            <h2 id="obj-heading" className="font-display text-base font-semibold">
              Objectives
            </h2>
            {objectives.map((o) => (
              <div key={o.title} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1 text-sm">
                <span>{o.title}</span>
                <span className="num">{o.progress}%</span>
                <div className="col-span-2 h-2 overflow-hidden rounded bg-[var(--color-accent-soft)]" role="progressbar" aria-label={o.title} aria-valuenow={o.progress} aria-valuemin={0} aria-valuemax={100}>
                  <div className={`h-full rounded ${o.onTrack ? "bg-[var(--color-action)]" : "bg-[var(--color-warning)]"}`} style={{ width: `${o.progress}%` }} />
                </div>
                <span className={`text-xs ${o.onTrack ? "text-[var(--color-success)]" : "text-[var(--color-warning)]"}`}>
                  {o.onTrack ? "✓ On track" : "⚠ Behind pace"} · due {o.due}
                </span>
              </div>
            ))}
          </section>
          <section aria-labelledby="cal-heading" className="panel flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="cal-heading" className="font-display text-base font-semibold">
                Upcoming content
              </h2>
              <Link href="/assistant" className="text-sm text-[var(--color-text-accent)] underline underline-offset-4">
                Discuss with the Strategy Assistant
              </Link>
            </div>
            <ul className="flex flex-col divide-y divide-[var(--color-border)]">
              {contentCalendar.map((c) => (
                <li key={c.title} className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-3 py-2 text-sm">
                  <span className="num text-[var(--color-text-muted)]">{c.date}</span>
                  <span>
                    <Link href={`/assistant?about=${encodeURIComponent(c.title)}`} className="hover:underline">
                      {c.title}
                    </Link>
                    <span className="block text-xs text-[var(--color-text-muted)]">
                      {c.channel} · {c.status}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
      <p className="text-xs text-[var(--color-text-muted)]">Kaimai Hot Pools and every figure on this page are invented for the preview.</p>
    </div>
  );
}
