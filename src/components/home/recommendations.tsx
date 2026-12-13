"use client";

import { useState } from "react";
import { recommendations } from "@/lib/preview/sample";
import { EvidenceBadge } from "./evidence";

type Outcome = "accepted" | "dismissed";

export function Recommendations() {
  const [outcomes, setOutcomes] = useState<Record<string, Outcome>>({});
  return (
    <section aria-labelledby="recs-heading" className="panel flex flex-col gap-3">
      <h2 id="recs-heading" className="font-display text-base font-semibold">
        Recommendations for you
      </h2>
      {recommendations.map((r) => {
        const outcome = outcomes[r.id];
        return (
          <article key={r.id} className={`grid gap-1.5 rounded-xl border border-[var(--color-border)] p-3 ${outcome ? "bg-[var(--color-accent-soft)]" : ""}`}>
            <h3 className="font-semibold">{r.title}</h3>
            <p className="text-sm">{r.why}</p>
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--color-text-muted)]">
              <span>{r.agent}</span>
              <span>{r.source}</span>
              <EvidenceBadge kind={r.evidence} />
            </p>
            {outcome ? (
              <p role="status" className="text-sm text-[var(--color-success)]">
                {outcome === "accepted"
                  ? "✓ Would be added to Projects and Tasks for review. Preview only: nothing is saved."
                  : "Dismissed. The reason would be kept as a learning. Preview only: nothing is saved."}
              </p>
            ) : (
              <div className="mt-1 flex gap-2">
                <button type="button" className="btn-primary text-sm" onClick={() => setOutcomes((o) => ({ ...o, [r.id]: "accepted" }))}>
                  Accept as task
                </button>
                <button type="button" className="btn-secondary text-sm" onClick={() => setOutcomes((o) => ({ ...o, [r.id]: "dismissed" }))}>
                  Dismiss
                </button>
              </div>
            )}
          </article>
        );
      })}
    </section>
  );
}
