import Link from "next/link";
import { TaskTable } from "@/components/demo-lists";
import { cx, PageHeader } from "@/components/ui";
import { currentBrand } from "@/lib/demo/brand";
import { demoData, viewName, type Task } from "@/lib/demo/data";

export const metadata = { title: "Tasks · Online" };

const VIEWS = {
  open: { label: "Open", empty: "No open tasks." },
  today: { label: "Due today", empty: "Nothing due today." },
  overdue: { label: "Overdue", empty: "Nothing overdue." },
  blocked: { label: "Blocked", empty: "Nothing blocked." },
  done: { label: "Done", empty: "No completed tasks yet." },
  all: { label: "All", empty: "No tasks yet." },
} as const;
type View = keyof typeof VIEWS;

export default async function Tasks({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const raw = (await searchParams).view;
  const view: View = raw && raw in VIEWS ? (raw as View) : "open";
  const brand = await currentBrand();
  const { tasks: all, today } = demoData(undefined, brand);
  const pick: Record<View, (t: Task) => boolean> = {
    open: (t) => t.status !== "done",
    today: (t) => t.status !== "done" && t.due_date === today,
    overdue: (t) => t.status !== "done" && !!t.due_date && t.due_date < today,
    blocked: (t) => t.status === "blocked",
    done: (t) => t.status === "done",
    all: () => true,
  };
  return (
    <>
      <PageHeader eyebrow={`${viewName(brand)} · all workspaces`} title="Tasks" />
      <nav aria-label="Task views" className="mb-6 flex flex-wrap gap-1">
        {(Object.keys(VIEWS) as View[]).map((v) => (
          <Link
            key={v}
            href={v === "open" ? "/tasks" : `/tasks?view=${v}`}
            aria-current={v === view ? "page" : undefined}
            className={cx("rounded-pill border px-4 py-1.5 text-sm", v === view ? "border-action bg-action font-medium text-on-action" : "border-line-strong text-ink hover:bg-surface-muted")}
          >
            {VIEWS[v].label} <span className="text-xs font-medium tabular-nums">{all.filter(pick[v]).length}</span>
          </Link>
        ))}
      </nav>
      <TaskTable tasks={all.filter(pick[view])} today={today} showWorkspace showBrand={brand === "all"} empty={VIEWS[view].empty} />
    </>
  );
}
