import Link from "next/link";
import { PeopleCards, TaskList } from "@/components/demo-lists";
import { buttonClass, InfoNote, PageHeader } from "@/components/ui";
import { currentBrand, demoView } from "@/lib/demo/brand";
import { addDays, AREAS, team, viewName, type Task } from "@/lib/demo/data";
import { PRIORITY_LABEL, STATUS_LABEL, TASK_PRIORITIES, TASK_STATUSES } from "@/server/task-options";

export const metadata = { title: "Tasks · Te Puia Group" };

/*
  Tasks, laid out like the earlier prototype: a card per person, filters, then tasks grouped by when
  they're due. Filters are a plain GET form, so a filtered view can be linked and works without
  JavaScript. The Team page folded into this one (owner's screenshots, 13 Dec 2026).
*/
type Params = { added?: string; owner?: string; area?: string; priority?: string; status?: string; due?: string };
const STATUS_OPTIONS = [["open", "Open"], ...TASK_STATUSES.map((s) => [s, STATUS_LABEL[s]]), ["all", "All"]] as const;
const DUE_LABEL = { today: "due today", overdue: "overdue", week: "due this week" } as const;
const pick = <T extends string>(v: string | undefined, allowed: readonly T[]) => (allowed.includes(v as T) ? (v as T) : undefined);

export default async function Tasks({ searchParams }: { searchParams: Promise<Params> }) {
  const q = await searchParams;
  const brand = await currentBrand();
  const d = await demoView(brand);
  const { today } = d;
  const owner = pick(q.owner, team.map((p) => p.id));
  const area = pick(q.area, AREAS);
  const priority = pick(q.priority, TASK_PRIORITIES);
  const status = pick(q.status, STATUS_OPTIONS.map(([v]) => v)) ?? "open";
  const due = pick(q.due, Object.keys(DUE_LABEL) as (keyof typeof DUE_LABEL)[]);
  const weekEnd = addDays(today, 7);

  const shown = d.tasks.filter(
    (t) =>
      (!owner || t.owner_id === owner) &&
      (!area || t.area === area) &&
      (!priority || t.priority === priority) &&
      (status === "all" || (status === "open" ? t.status !== "done" : t.status === status)) &&
      (!due ||
        (t.status !== "done" &&
          t.due_date !== null &&
          (due === "today" ? t.due_date === today : due === "overdue" ? t.due_date < today : t.due_date <= weekEnd))),
  );
  const byDue = (a: Task, b: Task) => (a.due_date ?? "9999").localeCompare(b.due_date ?? "9999");
  const groups: { title: string; tasks: Task[] }[] = [
    { title: "Overdue", tasks: shown.filter((t) => t.status !== "done" && t.due_date !== null && t.due_date < today) },
    { title: "This week", tasks: shown.filter((t) => t.status !== "done" && t.due_date !== null && t.due_date >= today && t.due_date <= weekEnd) },
    { title: "Later", tasks: shown.filter((t) => t.status !== "done" && t.due_date !== null && t.due_date > weekEnd) },
    { title: "No due date", tasks: shown.filter((t) => t.status !== "done" && t.due_date === null) },
    { title: "Done", tasks: shown.filter((t) => t.status === "done") },
  ].map((g) => ({ ...g, tasks: g.tasks.sort(byDue) })).filter((g) => g.tasks.length > 0);

  const all = brand === "all";
  const people = d.people.filter((p) => all || p.open.length > 0);
  const selectClass = "min-h-9 rounded-md border border-control bg-surface px-2 text-sm text-ink";
  return (
    <>
      <PageHeader
        title="Tasks"
        description={all ? "Work for every brand across the Group, sorted by due date." : `Work for ${viewName(brand)}, sorted by due date.`}
        actions={<Link href="/tasks/new" className={buttonClass("primary", "md")}>New task</Link>}
      />
      {q.added && <p role="status" className="mb-4 rounded-lg border border-success px-4 py-2.5 text-sm text-success">Task added. It&apos;s kept in this browser for the demo.</p>}
      <PeopleCards people={people} />

      <form action="/tasks" className="mt-6 flex flex-wrap items-end gap-x-4 gap-y-3 border-b border-line pb-4">
        <label className="flex items-center gap-2 text-sm text-muted">
          Owner
          <select name="owner" defaultValue={owner ?? ""} className={selectClass}>
            <option value="">Everyone</option>
            {team.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm text-muted">
          Area
          <select name="area" defaultValue={area ?? ""} className={selectClass}>
            <option value="">All areas</option>
            {AREAS.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm text-muted">
          Priority
          <select name="priority" defaultValue={priority ?? ""} className={selectClass}>
            <option value="">All</option>
            {[...TASK_PRIORITIES].reverse().map((p) => <option key={p} value={p}>{PRIORITY_LABEL[p]}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm text-muted">
          Status
          <select name="status" defaultValue={status} className={selectClass}>
            {STATUS_OPTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
        {due && <input type="hidden" name="due" value={due} />}
        <button type="submit" className={buttonClass("secondary", "sm")}>Apply</button>
        <p className="ml-auto text-sm text-muted">
          {shown.length} {shown.length === 1 ? "task" : "tasks"}
          {due && <> {DUE_LABEL[due]}</>}
        </p>
      </form>

      <InfoNote className="mt-4">Sample tasks for the team demo: apart from Ani, the owners are test people. Tasks you add are kept in this browser only.</InfoNote>

      {groups.length === 0 && <p className="py-10 text-sm text-muted">No tasks match these filters.</p>}
      {groups.map((g) => {
        const id = `g-${g.title.toLowerCase().replace(/\s+/g, "-")}`;
        return (
          <section key={g.title} aria-labelledby={id} className="mt-6">
            <h2 id={id} className="mb-3 flex items-center gap-2 font-medium text-ink">
              {g.title}
              <span className="rounded-pill bg-surface-muted px-2 text-xs tabular-nums text-muted">{g.tasks.length}</span>
            </h2>
            <TaskList tasks={g.tasks} today={today} showBrand={all} empty="" />
          </section>
        );
      })}
    </>
  );
}
