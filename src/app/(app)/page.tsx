import Link from "next/link";
import { setBrand } from "./brand-actions";
import { BrandDot } from "@/components/brand-dot";
import { ObjectiveCards, PeopleCards, TaskList } from "@/components/demo-lists";
import { ButtonLink, formatDate, PageHeader, Panel, relativeDay, StatCard } from "@/components/ui";
import { currentBrand } from "@/lib/demo/brand";
import { demoData, HOME_TIMEZONE, person, viewName } from "@/lib/demo/data";

export const metadata = { title: "Overview · Te Puia Group" };

/*
  Overview: the day at a glance for the brand being viewed (Group = every brand), in the earlier
  prototype's layout: title and summary, figure cards, the team's workload, then panels.
*/
function greeting(now: Date) {
  const hour = Number(new Intl.DateTimeFormat("en-NZ", { hour: "numeric", hourCycle: "h23", timeZone: HOME_TIMEZONE }).format(now));
  return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
}
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const ago = (hours: number) => (hours < 1 ? "just now" : hours < 24 ? `${hours} hour${hours === 1 ? "" : "s"} ago` : `${Math.floor(hours / 24)} day${hours < 48 ? "" : "s"} ago`);

export default async function Overview() {
  const brand = await currentBrand();
  const all = brand === "all";
  const d = demoData(undefined, brand);
  const { counts } = d;
  const summary =
    [
      counts.due_today ? `${plural(counts.due_today, "thing")} due today` : "nothing due today",
      counts.overdue ? `${counts.overdue} overdue` : null,
      counts.blocked ? `${counts.blocked} blocked` : null,
    ]
      .filter(Boolean)
      .join(", ") + `. ${plural(counts.done_week, "task")} completed this week.`;
  const scope = all ? "Across all Te Puia Group brands" : `For ${viewName(brand)}`;
  const people = d.people.filter((p) => all || p.open.length > 0);

  return (
    <>
      <PageHeader
        eyebrow={formatDate(d.today, { weekday: "long", day: "numeric", month: "long" })}
        title={`${greeting(new Date())}, ${person.name}`}
        description={`${scope}: ${summary}`}
        actions={<ButtonLink variant="primary" size="sm" href="/assistant">Ask the assistant</ButtonLink>}
      />

      <ul aria-label="At a glance" className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        <li><StatCard label="Due today" value={counts.due_today} href="/tasks?due=today" /></li>
        <li><StatCard label="Overdue" value={counts.overdue} href="/tasks?due=overdue" alert={counts.overdue > 0} /></li>
        <li><StatCard label="Blocked" value={counts.blocked} href="/tasks?status=blocked" alert={counts.blocked > 0} /></li>
        <li><StatCard label="Open" value={counts.open} href="/tasks" /></li>
        <li><StatCard label="Done this week" value={counts.done_week} href="/tasks?status=done" /></li>
      </ul>

      <section aria-labelledby="team-heading" className="mt-8">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 id="team-heading" className="font-medium text-ink">Team</h2>
          <Link href="/tasks" className="text-sm text-accent-ink underline underline-offset-4">Everyone&apos;s tasks</Link>
        </div>
        <PeopleCards people={people} />
      </section>

      <div className="mt-8 grid gap-4 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-7">
          <Panel title="Needs attention" action={<Link href="/tasks" className="rounded-md border border-line bg-surface px-2.5 py-1 text-sm text-ink hover:border-control">All</Link>}>
            <TaskList tasks={d.focus} today={d.today} showBrand={all} compact empty="Nothing needs attention right now." />
          </Panel>
          <Panel title="Objectives" action={<Link href="/strategy" className="rounded-md border border-line bg-surface px-2.5 py-1 text-sm text-ink hover:border-control">All</Link>}>
            <ObjectiveCards objectives={d.objectives} showBrand={all} empty="No objectives for this brand yet." />
          </Panel>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-5">
          {all && (
            <Panel title="Brands">
              <ul className="flex flex-col gap-2">
                {d.brands.map((b) => (
                  <li key={b.id} className="flex items-center justify-between gap-3 rounded-lg border border-line bg-surface px-4 py-3">
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 text-ink"><BrandDot brand={b.id} />{b.name}</p>
                      <p className="mt-0.5 text-sm text-muted">
                        {plural(b.open_tasks, "open task")}
                        {b.overdue > 0 && <span className="text-danger"> · {b.overdue} overdue</span>}
                        {` · ${plural(b.objectives, "objective")}`}
                      </p>
                    </div>
                    <form action={setBrand}>
                      <input type="hidden" name="brand" value={b.id} />
                      <button type="submit" className="min-h-9 shrink-0 rounded-md border border-line px-3 text-sm text-ink hover:border-control">
                        View<span className="sr-only"> {b.name} only</span>
                      </button>
                    </form>
                  </li>
                ))}
              </ul>
            </Panel>
          )}

          <Panel title="Coming up">
            {d.upcoming.length === 0 && <p className="px-1 text-sm text-muted">Nothing due in the next 30 days.</p>}
            <ul className="flex flex-col gap-2 empty:hidden">
              {d.upcoming.slice(0, 6).map((u) => (
                <li key={u.id} className="grid grid-cols-[5.5rem_1fr] gap-3 rounded-lg border border-line bg-surface px-4 py-3">
                  <time dateTime={u.due_date!} className="text-xs tabular-nums leading-6 text-muted">
                    {relativeDay(u.due_date!, d.today).length <= 9 ? relativeDay(u.due_date!, d.today) : formatDate(u.due_date!, { day: "numeric", month: "short" })}
                  </time>
                  <div className="min-w-0">
                    <p className="truncate text-ink">{u.title}</p>
                    <p className="flex items-center gap-1.5 text-sm text-muted">
                      {all && <><BrandDot brand={u.brand_id} />{u.brand_name} · </>}{u.owner_name}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Recently done">
            {d.activity.length === 0 && <p className="px-1 text-sm text-muted">Nothing completed yet.</p>}
            <ul className="flex flex-col gap-3 px-1 empty:hidden">
              {d.activity.map((a) => (
                <li key={a.title} className="text-sm leading-relaxed">
                  <span className="text-ink">{a.actor}</span> <span className="text-muted">{a.verb}</span> <span className="text-ink">{a.title}</span>
                  <span className="block text-xs text-muted">{ago(a.hours_ago)}{all ? ` · ${a.brand_name}` : ""}</span>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
      <p className="mt-10 text-xs text-muted">Team demo: Te Puia&apos;s name and brand names are real; every task, objective and figure here is sample data. Nothing you do is saved.</p>
    </>
  );
}
