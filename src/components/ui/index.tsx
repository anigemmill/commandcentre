/*
  Command Centre design system: primitives (docs/design-system.md, spec 09 §5–6).
  Server-safe (no hooks). Semantic tokens only. Editorial rules: headings and hairline rules group
  content; one white working surface per area at most; forest is for action and emphasis.
*/
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { OBJECTIVE_STATUS_LABEL, PRIORITY_LABEL, STATUS_LABEL, type ObjectiveStatus, type TaskPriority, type TaskStatus } from "@/server/task-options";
import { EVIDENCE_HELP, EVIDENCE_LABEL, type Evidence } from "@/lib/demo/channels";

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

/* ---------- Buttons ---------- */
type Variant = "primary" | "secondary" | "ghost" | "danger";
export function buttonClass(variant: Variant = "primary", size: "sm" | "md" = "md") {
  return cx(
    "inline-flex items-center justify-center gap-2 rounded-pill font-medium transition-colors duration-(--oi-duration-fast) disabled:opacity-60 disabled:cursor-not-allowed",
    size === "md" ? "min-h-11 px-5 text-base" : "min-h-8 px-3.5 text-sm",
    variant === "primary" && "bg-action text-on-action hover:bg-action-hover",
    variant === "secondary" && "border-[1.5px] border-ink bg-transparent text-ink hover:bg-surface-muted",
    variant === "ghost" && "text-ink hover:bg-surface-muted",
    variant === "danger" && "text-danger hover:bg-surface-muted",
  );
}
export function Button({ variant = "primary", size = "md", className, ...rest }: ComponentProps<"button"> & { variant?: Variant; size?: "sm" | "md" }) {
  return <button className={cx(buttonClass(variant, size), className)} {...rest} />;
}
export function ButtonLink({ variant = "secondary", size = "md", className, ...rest }: ComponentProps<typeof Link> & { variant?: Variant; size?: "sm" | "md" }) {
  return <Link className={cx(buttonClass(variant, size), className)} {...rest} />;
}

/* ---------- Forms ---------- */
export const controlClass =
  "mt-1.5 block w-full min-h-11 rounded-md border border-control bg-surface px-3 py-2 text-base text-ink placeholder:text-muted";
export function Field({ label, optional, hint, className, children }: { label: string; optional?: boolean; hint?: string; className?: string; children: ReactNode }) {
  return (
    <label className={cx("block text-sm font-medium text-ink", className)}>
      {label}
      {optional && <span className="ml-1 font-normal text-muted">optional</span>}
      {children}
      {hint && <span className="mt-1 block text-xs font-normal text-muted">{hint}</span>}
    </label>
  );
}

/* ---------- Typography and structure ---------- */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cx("label text-muted", className)}>{children}</p>;
}

/** Page title, a one-line description and the page's main actions (the earlier prototype's layout). */
export function PageHeader({ eyebrow, title, description, actions }: { eyebrow?: ReactNode; title: ReactNode; description?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="flex flex-col gap-4 pb-6 md:flex-row md:items-end md:justify-between">
      <div className="max-w-[72ch]">
        {eyebrow && <p className="mb-1 text-sm text-muted">{eyebrow}</p>}
        <h1 className="font-display text-[2rem] font-normal leading-tight tracking-[-0.02em] text-ink">{title}</h1>
        {description && <p className="mt-1 text-base text-muted">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

/** A soft panel holding white rows or cards, with a heading and an optional action. */
export function Panel({ title, id, action, className, children }: { title: string; id?: string; action?: ReactNode; className?: string; children: ReactNode }) {
  const headingId = id ?? `p-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <section aria-labelledby={headingId} className={cx("rounded-xl bg-surface-muted p-4", className)}>
      <div className="flex min-h-9 items-center justify-between gap-3 px-1 pb-3">
        <h2 id={headingId} className="font-medium text-ink">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

/** A white figure card: label, big number and a note. */
export function StatCard({ label, value, note, href, alert }: { label: string; value: number | string; note?: ReactNode; href?: string; alert?: boolean }) {
  const body = (
    <>
      <p className="text-sm text-muted">{label}</p>
      <p className={cx("mt-2 font-display text-[1.75rem] leading-none tabular-nums", alert ? "text-danger" : "text-ink")}>
        {value}
        {alert && <span className="sr-only"> (needs attention)</span>}
      </p>
      {note && <p className="mt-2 text-sm text-muted">{note}</p>}
    </>
  );
  const cls = "block rounded-xl border border-line bg-surface p-4";
  return href ? <Link href={href} className={cx(cls, "hover:border-control")}>{body}</Link> : <div className={cls}>{body}</div>;
}

/** A quiet information line, e.g. "sample data" notes. */
export function InfoNote({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cx("flex items-start gap-2 rounded-lg bg-surface-muted px-4 py-2.5 text-sm text-muted", className)}>
      <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className="mt-0.5 shrink-0">
        <circle cx="10" cy="10" r="7" /><path d="M10 9v4.5M10 6.5v.01" />
      </svg>
      <span>{children}</span>
    </p>
  );
}

/** Small outlined tag, e.g. a task's area. */
export function Tag({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cx("inline-flex items-center rounded-md border border-line px-1.5 text-xs text-ink", className)}>{children}</span>;
}

/** Priority as a tag: High and Urgent stand out, Normal and Low stay quiet. */
export function PriorityTag({ priority }: { priority: TaskPriority }) {
  if (priority === "normal" || priority === "low") return <span className="text-xs text-muted">{PRIORITY_LABEL[priority]}</span>;
  return <span className="inline-flex items-center rounded-md bg-danger-soft px-1.5 text-xs font-medium text-danger">{PRIORITY_LABEL[priority]}</span>;
}

/** A person's initial in a circle. Decorative: the name is always shown or announced next to it. */
export function Avatar({ name, className }: { name: string; className?: string }) {
  return <span aria-hidden="true" className={cx("grid size-7 shrink-0 place-items-center rounded-full bg-brand text-xs font-medium text-on-brand", className)}>{name[0]}</span>;
}

/** A content group: mono label above a hairline rule. No card. */
export function Section({ label, index, id, action, className, children }: { label: string; index?: number; id?: string; action?: ReactNode; className?: string; children: ReactNode }) {
  const headingId = id ?? `s-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <section aria-labelledby={headingId} className={className}>
      <div className="flex min-h-8 items-end justify-between border-b border-line-strong pb-3">
        <h2 id={headingId} className="label text-ink">
          {index !== undefined && <span aria-hidden="true" className="mr-3 text-accent-ink">[ {String(index).padStart(2, "0")} ]</span>}
          {label}
        </h2>
        {action}
      </div>
      <div className="pt-2">{children}</div>
    </section>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <p className="py-6 text-sm text-muted">{children}</p>;
}

export function TextLink({ className, ...rest }: ComponentProps<typeof Link>) {
  return <Link className={cx("text-sm text-accent-ink underline decoration-line underline-offset-4 hover:decoration-current", className)} {...rest} />;
}

/* ---------- Status indicators: shape + text, never colour alone ---------- */
const STATUS_TONE: Record<TaskStatus, string> = {
  todo: "text-muted",
  in_progress: "text-info",
  blocked: "text-danger",
  in_review: "text-warning",
  done: "text-success",
};
function StatusGlyph({ status }: { status: TaskStatus }) {
  const common = { width: 12, height: 12, viewBox: "0 0 12 12", "aria-hidden": true, className: cx("shrink-0", STATUS_TONE[status]) } as const;
  switch (status) {
    case "todo":
      return <svg {...common}><circle cx="6" cy="6" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>;
    case "in_progress":
      return <svg {...common}><circle cx="6" cy="6" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M6 1.5a4.5 4.5 0 0 1 0 9z" fill="currentColor" /></svg>;
    case "blocked":
      return <svg {...common}><circle cx="6" cy="6" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M3 9 9 3" stroke="currentColor" strokeWidth="1.5" /></svg>;
    case "in_review":
      return <svg {...common}><circle cx="6" cy="6" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.5" /><circle cx="6" cy="6" r="1.75" fill="currentColor" /></svg>;
    case "done":
      return <svg {...common}><circle cx="6" cy="6" r="5.25" fill="currentColor" /><path d="m3.6 6.1 1.6 1.6 3.2-3.3" fill="none" className="stroke-surface" strokeWidth="1.4" /></svg>;
  }
}
export function TaskStatusIndicator({ status, hideLabel }: { status: TaskStatus; hideLabel?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-ink">
      <StatusGlyph status={status} />
      <span className={hideLabel ? "sr-only" : undefined}>{STATUS_LABEL[status]}</span>
    </span>
  );
}

export function PriorityLabel({ priority }: { priority: TaskPriority }) {
  if (priority === "normal" || priority === "low") return <span className="label text-muted">{PRIORITY_LABEL[priority]}</span>;
  return (
    <span className={cx("label", priority === "urgent" ? "text-danger" : "text-accent-ink")}>
      {priority === "urgent" ? "▲▲ " : "▲ "}
      {PRIORITY_LABEL[priority]}
    </span>
  );
}

export function ObjectiveStatusLabel({ status }: { status: ObjectiveStatus }) {
  return <span className={cx("label", status === "achieved" ? "text-success" : status === "active" ? "text-accent-ink" : "text-muted")}>{OBJECTIVE_STATUS_LABEL[status]}</span>;
}

/** Real progress only: done of total linked tasks. With no linked tasks it says so instead of showing 0%. */
export function Progress({ done, total, label }: { done: number; total: number; label: string }) {
  if (total === 0) return <p className="text-xs text-muted">No tasks linked yet</p>;
  const pct = Math.round((done / total) * 100);
  return (
    <div className="flex items-center gap-3">
      <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} aria-valuetext={`${done} of ${total} tasks done`} className="h-1.5 flex-1 overflow-hidden rounded-pill bg-line">
        <div className="h-full rounded-pill bg-accent-ink" style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs font-medium tabular-nums text-muted">{done}/{total}</span>
    </div>
  );
}

/* ---------- Dates (plain YYYY-MM-DD values, formatted without timezone shifts) ---------- */
const DAY = 86_400_000;
const asUtc = (d: string) => Date.parse(`${d}T00:00:00Z`);
export function formatDate(d: string, opts: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" }) {
  return new Intl.DateTimeFormat("en-NZ", { ...opts, timeZone: "UTC" }).format(asUtc(d));
}
export function relativeDay(d: string, today: string) {
  const diff = Math.round((asUtc(d) - asUtc(today)) / DAY);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  if (diff < 0) return `${-diff} days overdue`;
  if (diff < 7) return formatDate(d, { weekday: "long" });
  return formatDate(d);
}
export function DueLabel({ date, today, done }: { date: string | null; today: string; done?: boolean }) {
  if (!date) return <span className="text-sm text-muted">No date</span>;
  const overdue = !done && date < today;
  return (
    <time dateTime={date} className={cx("text-xs font-medium tabular-nums", overdue ? "text-danger" : date === today ? "text-ink" : "text-muted")}>
      {relativeDay(date, today)}
    </time>
  );
}
export function timeAgo(at: Date, now = new Date()) {
  const s = Math.round((now.getTime() - at.getTime()) / 1000);
  const rtf = new Intl.RelativeTimeFormat("en-NZ", { numeric: "auto" });
  if (s < 60) return "just now";
  if (s < 3600) return rtf.format(-Math.floor(s / 60), "minute");
  if (s < 86400) return rtf.format(-Math.floor(s / 3600), "hour");
  return rtf.format(-Math.floor(s / 86400), "day");
}

/* ---------- Tables ---------- */
export const tableClass = "w-full border-collapse text-left text-sm";
export const thClass = "border-b border-line py-3 pr-4 label text-muted";
export const tdClass = "border-b border-line py-3.5 pr-4 align-middle text-base";

/** Page tabs as links (`?tab=`), so each tab has its own address and works without JavaScript. */
export function Tabs({ base, current, tabs, label }: { base: string; current: string; tabs: { id: string; label: string; count?: number }[]; label: string }) {
  return (
    <nav aria-label={label} className="mb-6 overflow-x-auto border-b border-line">
      <ul className="flex min-w-max gap-1">
        {tabs.map((t) => {
          const active = t.id === current;
          return (
            <li key={t.id}>
              <Link
                href={t.id === tabs[0].id ? base : `${base}?tab=${t.id}`}
                aria-current={active ? "page" : undefined}
                className={cx(
                  "-mb-px flex items-center gap-2 border-b-2 px-3 py-2.5 text-sm",
                  active ? "border-accent-ink font-medium text-accent-ink" : "border-transparent text-muted hover:text-ink",
                )}
              >
                {t.label}
                {t.count !== undefined && <span className="rounded-full bg-surface-muted px-1.5 text-xs tabular-nums text-muted">{t.count}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

const EVIDENCE_STYLE: Record<Evidence, string> = {
  measured: "border-success text-success",
  platform_reported: "border-info text-info",
  estimated: "border-warning text-warning border-dashed",
  ai_interpretation: "border-accent-ink text-accent-ink",
};

/** Where a number or finding comes from. Always text, never colour alone (CLAUDE.md evidence rule). */
export function EvidenceTag({ evidence }: { evidence: Evidence }) {
  return <span className={cx("inline-flex items-center whitespace-nowrap rounded-md border px-1.5 text-xs", EVIDENCE_STYLE[evidence])}>{EVIDENCE_LABEL[evidence]}</span>;
}

/** The four evidence labels, explained. Shown at the top of pages with figures. */
export function EvidenceLegend() {
  return (
    <section aria-label="What the labels mean" className="mb-6 rounded-xl border border-line bg-surface p-4">
      <p className="text-sm text-ink">Every figure says where it comes from. All figures on this page are <strong className="font-medium">sample data</strong> for the demo.</p>
      <dl className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {(Object.keys(EVIDENCE_LABEL) as Evidence[]).map((e) => (
          <div key={e}>
            <dt><EvidenceTag evidence={e} /></dt>
            <dd className="mt-1 text-sm text-muted">{EVIDENCE_HELP[e]}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** A wide table's scroll box: focusable and labelled, so keyboard users can scroll it too. */
export function ScrollArea({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <div role="region" aria-label={label} tabIndex={0} className={cx("relative overflow-x-auto", className)}>
      {children}
    </div>
  );
}
