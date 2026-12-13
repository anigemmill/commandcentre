import { EVIDENCE_LABEL, type Evidence } from "@/lib/preview/sample";

const COLOUR: Record<Evidence, string> = {
  measured: "text-[var(--color-success)]",
  platform_reported: "text-[var(--color-info)]",
  estimated: "text-[var(--color-warning)]",
  ai_interpretation: "text-[var(--color-text-accent)]",
};

/** Evidence label: text plus colour, never colour alone (blueprint §12, §17). */
export function EvidenceBadge({ kind }: { kind: Evidence }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--color-border-control)] px-2 py-0.5 text-xs ${COLOUR[kind]}`}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {EVIDENCE_LABEL[kind]}
    </span>
  );
}
