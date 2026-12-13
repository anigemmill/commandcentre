import Link from "next/link";
import { DueLabel, EmptyState, formatDate, ObjectiveStatusLabel, PriorityLabel, Progress, TaskStatusIndicator, tableClass, tdClass, thClass } from "@/components/ui";
import type { Objective, Task } from "@/lib/demo/data";

/*
  Online's task table and objective list (claude/cc-mvp src/components/task-table.tsx), read-only for
  the team demo: there is no database behind it, so status is shown, not edited.
*/
export function TaskTable({ tasks, today, showWorkspace, showBrand, empty }: { tasks: Task[]; today: string; showWorkspace?: boolean; showBrand?: boolean; empty: string }) {
  if (tasks.length === 0) return <EmptyState>{empty}</EmptyState>;
  return (
    <table className={tableClass}>
      <thead>
        <tr>
          <th scope="col" className={thClass}>Task</th>
          {showWorkspace && <th scope="col" className={`${thClass} hidden md:table-cell`}>Workspace</th>}
          <th scope="col" className={`${thClass} hidden sm:table-cell`}>Priority</th>
          <th scope="col" className={thClass}>Due</th>
          <th scope="col" className={thClass}>Status</th>
        </tr>
      </thead>
      <tbody>
        {tasks.map((t) => (
          <tr key={t.id}>
            <td className={tdClass}>
              <div className="flex items-start gap-3">
                <span className="pt-1"><TaskStatusIndicator status={t.status} hideLabel /></span>
                <div className="min-w-0">
                  <p className={t.status === "done" ? "text-muted line-through" : "font-medium text-ink"}>{t.title}</p>
                  <p className="mt-0.5 text-sm text-muted">{[showBrand && t.brand_name, t.owner_name, t.objective_title && `→ ${t.objective_title}`].filter(Boolean).join(" · ")}</p>
                </div>
              </div>
            </td>
            {showWorkspace && (
              <td className={`${tdClass} hidden text-muted md:table-cell`}>
                <Link href={`/w/${t.workspace_id}`} className="hover:text-ink hover:underline">{t.workspace_name}</Link>
              </td>
            )}
            <td className={`${tdClass} hidden sm:table-cell`}><PriorityLabel priority={t.priority} /></td>
            <td className={tdClass}><DueLabel date={t.due_date} today={today} done={t.status === "done"} /></td>
            <td className={tdClass}><TaskStatusIndicator status={t.status} /></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function ObjectiveList({ objectives, showWorkspace, showBrand, empty }: { objectives: Objective[]; showWorkspace?: boolean; showBrand?: boolean; empty: string }) {
  if (objectives.length === 0) return <EmptyState>{empty}</EmptyState>;
  return (
    <ul className="divide-y divide-line">
      {objectives.map((o) => (
        <li key={o.id} className="grid gap-4 py-5 md:grid-cols-[1fr_11rem] md:items-center md:gap-8">
          <div className="min-w-0">
            <ObjectiveStatusLabel status={o.status} />
            <p className="mt-1 font-display text-lg leading-snug">{o.title}</p>
            <p className="mt-1 text-sm text-muted">
              {[showBrand && o.brand_name, showWorkspace && o.workspace_name, `Target ${formatDate(o.target_date, { day: "numeric", month: "short", year: "numeric" })}`, o.owner_name].filter(Boolean).join(" · ")}
            </p>
          </div>
          <Progress done={o.tasks_done} total={o.tasks_total} label={`Progress on ${o.title}`} />
        </li>
      ))}
    </ul>
  );
}
