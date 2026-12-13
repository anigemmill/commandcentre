import Link from "next/link";
import { BrandDot } from "@/components/brand-dot";
import { Avatar, cx, EmptyState, formatDate, ObjectiveStatusLabel, PriorityTag, Progress, Tag, TaskStatusIndicator } from "@/components/ui";
import { brands, type demoData, type Objective, type Task } from "@/lib/demo/data";

/*
  Task rows, people cards and objective cards in the earlier Te Puia Group prototype's layout (owner's
  screenshots, 13 Dec 2026). Read-only: the demo has no database, so status and owner are shown, not
  edited.
*/
const short = (t: { brand_id: Task["brand_id"] }) => brands.find((b) => b.id === t.brand_id)!.short;

export function DueText({ date, today, done }: { date: string | null; today: string; done?: boolean }) {
  if (!date) return <span className="text-xs text-muted">No due date</span>;
  const label = formatDate(date, { day: "numeric", month: "short" });
  if (!done && date < today) return <time dateTime={date} className="text-xs font-medium text-danger">Overdue · {label}</time>;
  return <time dateTime={date} className="text-xs text-muted">{date === today ? "Due today" : `Due ${label}`}</time>;
}

export function TaskRow({ task: t, today, showBrand = true, compact }: { task: Task; today: string; showBrand?: boolean; compact?: boolean }) {
  const done = t.status === "done";
  return (
    <li>
      <details className="group rounded-lg border border-line bg-surface">
        <summary className="flex cursor-pointer list-none items-start gap-3 px-4 py-3">
          <span className="pt-1"><TaskStatusIndicator status={t.status} hideLabel /></span>
          <span className="min-w-0 flex-1">
            <span className={cx("block line-clamp-2", done ? "text-muted line-through" : "text-ink")}>{t.title}</span>
            <span className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1">
              {showBrand && (
                <span className="inline-flex items-center gap-1.5 text-xs text-ink"><BrandDot brand={t.brand_id} />{short(t)}</span>
              )}
              <Tag>{t.area}</Tag>
              {t.added && <Tag className="border-info text-info">Added by you</Tag>}
              <PriorityTag priority={t.priority} />
              <DueText date={t.due_date} today={today} done={done} />
            </span>
          </span>
          {compact ? (
            <span className="hidden sm:block" title={t.owner_name}><Avatar name={t.owner_name} /><span className="sr-only">Owner: {t.owner_name}</span></span>
          ) : (
            <>
              <span className="hidden items-center gap-2 text-sm text-ink sm:flex">
                <Avatar name={t.owner_name} />
                <span className="max-w-36 truncate">{t.owner_name}</span>
              </span>
              <span aria-hidden="true" className="hidden w-24 shrink-0 pt-1 md:block"><TaskStatusIndicator status={t.status} /></span>
            </>
          )}
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className="mt-1 shrink-0 text-muted transition-transform group-open:rotate-180">
            <path d="m5 8 5 5 5-5" />
          </svg>
        </summary>
        <dl className="grid gap-x-6 gap-y-2 border-t border-line px-4 py-3 text-sm sm:grid-cols-2">
          <div><dt className="text-muted">Owner</dt><dd className="text-ink">{t.owner_name}</dd></div>
          <div><dt className="text-muted">Status</dt><dd><TaskStatusIndicator status={t.status} /></dd></div>
          <div><dt className="text-muted">Brand</dt><dd className="text-ink">{t.brand_name}</dd></div>
          <div><dt className="text-muted">Objective</dt><dd className="text-ink">{t.objective_title ?? "Not linked to an objective"}</dd></div>
          <div className="sm:col-span-2">
            <Link href={`/assistant?about=${t.id}`} className="text-sm text-accent-ink underline underline-offset-4">Talk it through with the assistant</Link>
          </div>
        </dl>
      </details>
    </li>
  );
}

export function TaskList({ tasks, today, showBrand, compact, empty }: { tasks: Task[]; today: string; showBrand?: boolean; compact?: boolean; empty: string }) {
  if (tasks.length === 0) return <EmptyState>{empty}</EmptyState>;
  return (
    <ul className="flex flex-col gap-2">
      {tasks.map((t) => <TaskRow key={t.id} task={t} today={today} showBrand={showBrand} compact={compact} />)}
    </ul>
  );
}

type Person = ReturnType<typeof demoData>["people"][number];
/** One card per person: open, overdue and due this week. Each opens the Tasks page filtered to them. */
export function PeopleCards({ people, label = "Open tasks by person" }: { people: Person[]; label?: string }) {
  return (
    <ul aria-label={label} className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[repeat(auto-fit,minmax(13rem,1fr))]">
      {people.map((p) => (
        <li key={p.id}>
          <Link href={`/tasks?owner=${p.id}`} className="block h-full rounded-xl border border-line bg-surface p-4 hover:border-control">
            <span className="flex items-center gap-2">
              <Avatar name={p.name} />
              <span className="min-w-0 font-medium leading-snug text-ink" title={p.role}>
                {p.name}<span className="sr-only">, {p.role}</span>
              </span>
            </span>
            <span className="mt-3 grid grid-cols-3 gap-2">
              {[
                { label: "open", value: p.open.length },
                { label: "overdue", value: p.overdue, alert: p.overdue > 0 },
                { label: "this week", value: p.due_week },
              ].map((f) => (
                <span key={f.label}>
                  <span className={cx("block font-display text-xl tabular-nums", f.alert ? "text-danger" : "text-ink")}>{f.value}</span>
                  <span className="block text-xs text-muted">{f.label}</span>
                </span>
              ))}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function ObjectiveCards({ objectives, showBrand, empty }: { objectives: Objective[]; showBrand?: boolean; empty: string }) {
  if (objectives.length === 0) return <EmptyState>{empty}</EmptyState>;
  return (
    <ul className="flex flex-col gap-2">
      {objectives.map((o) => (
        <li key={o.id} className="rounded-lg border border-line bg-surface px-4 py-3">
          <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
            {showBrand && <span className="inline-flex items-center gap-1.5 text-ink"><BrandDot brand={o.brand_id} />{short(o)}</span>}
            <ObjectiveStatusLabel status={o.status} />
            <span className="text-muted">Target {formatDate(o.target_date, { day: "numeric", month: "short", year: "numeric" })} · {o.owner_name}</span>
          </p>
          <p className="mt-1.5 text-ink">{o.title}</p>
          <div className="mt-2.5"><Progress done={o.tasks_done} total={o.tasks_total} label={`Progress on ${o.title}`} /></div>
        </li>
      ))}
    </ul>
  );
}
