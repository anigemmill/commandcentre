import { BrandDot } from "@/components/brand-dot";
import { EmptyState, EvidenceTag, formatDate, Tag, cx } from "@/components/ui";
import { brands, type BrandId } from "@/lib/demo/data";
import type { Evidence } from "@/lib/demo/channels";

/* Small pieces shared by the demo's channel pages (Discoverability, Performance, Website, Intelligence…). */

export const shortBrand = (id: BrandId | "group") => (id === "group" ? "Group" : brands.find((b) => b.id === id)!.short);

export function BrandLabel({ brand, className }: { brand: BrandId | "group"; className?: string }) {
  return (
    <span className={cx("inline-flex items-center gap-1.5 text-xs text-ink", className)}>
      <BrandDot brand={brand === "group" ? "all" : brand} />
      {shortBrand(brand)}
    </span>
  );
}

const SEVERITY_STYLE = { High: "bg-danger-soft text-danger font-medium", Medium: "border border-line text-ink", Low: "text-muted" } as const;
export function SeverityTag({ severity }: { severity: keyof typeof SEVERITY_STYLE }) {
  return <span className={cx("inline-flex items-center rounded-md px-1.5 text-xs", SEVERITY_STYLE[severity])}>{severity}</span>;
}

/** A card for a finding or insight: title, detail, then brand, tags, source, date and evidence. */
export function FindingCard({ title, detail, brand, tags, source, date, evidence, showBrand = true }: {
  title: string; detail: string; brand: BrandId | "group"; tags?: React.ReactNode; source: string; date: string; evidence: Evidence; showBrand?: boolean;
}) {
  return (
    <article className="rounded-lg border border-line bg-surface px-4 py-3">
      <h3 className="text-ink">{title}</h3>
      <p className="mt-1 text-sm text-muted">{detail}</p>
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        {showBrand && <BrandLabel brand={brand} />}
        {tags}
        <EvidenceTag evidence={evidence} />
        <span className="text-xs text-muted">{source} · {formatDate(date, { day: "numeric", month: "short" })}</span>
      </div>
    </article>
  );
}

export function CardList<T>({ items, render, empty, label }: { items: T[]; render: (item: T) => React.ReactNode; empty: string; label: string }) {
  if (items.length === 0) return <EmptyState>{empty}</EmptyState>;
  return (
    <ul aria-label={label} className="flex flex-col gap-2">
      {items.map((it, i) => <li key={i}>{render(it)}</li>)}
    </ul>
  );
}

export { Tag };
