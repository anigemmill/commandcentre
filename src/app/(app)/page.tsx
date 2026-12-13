import Link from "next/link";
import { ButtonLink, DueLabel, formatDate, PriorityLabel, Progress, relativeDay, Section, TaskStatusIndicator, TextLink } from "@/components/ui";
import { setBrand } from "./brand-actions";
import { currentBrand } from "@/lib/demo/brand";
import { demoData, HOME_TIMEZONE, org, person, viewName } from "@/lib/demo/data";

export const metadata = { title: "Today · Online" };

/* Online's Today dashboard (claude/cc-mvp src/app/orgs/[orgId]/page.tsx) on the demo's test data. */
function greeting(now: Date) {
  const hour = Number(new Intl.DateTimeFormat("en-NZ", { hour: "numeric", hourCycle: "h23", timeZone: HOME_TIMEZONE }).format(now));
  return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
}
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const ago = (hours: number) => (hours < 1 ? "just now" : hours < 24 ? `${hours} hour${hours === 1 ? "" : "s"} ago` : `${Math.floor(hours / 24)} day${hours < 48 ? "" : "s"} ago`);

export default async function Today() {
  const now = new Date();
  const brand = await currentBrand();
  const all = brand === "all";
  const d = demoData(undefined, brand);
  const { counts } = d;
  const first = person.name.split(" ")[0];
  const summary =
    [
      counts.due_today ? `${plural(counts.due_today, "thing")} due today` : "nothing due today",
      counts.overdue ? `${counts.overdue} overdue` : null,
      counts.blocked ? `${counts.blocked} blocked` : null,
    ]
      .filter(Boolean)
      .join(", ") + `. ${plural(counts.done_week, "task")} completed this week.`;
  const scope = all ? `Across all ${org.name} brands` : `For ${viewName(brand)}`;
  const pulse = [
    { label: "Due today", value: counts.due_today, href: "/tasks?view=today" },
    { label: "Overdue", value: counts.overdue, href: "/tasks?view=overdue", alert: counts.overdue > 0 },
    { label: "Blocked", value: counts.blocked, href: "/tasks?view=blocked", alert: counts.blocked > 0 },
    { label: "Open", value: counts.open, href: "/tasks" },
    { label: "Done this week", value: counts.done_week, href: "/tasks?view=done" },
  ];

  return (
    <>
      <section aria-labelledby="greeting" className="mb-16 bg-brand text-on-brand">
        <div className="px-6 pb-8 pt-7 md:px-10 md:pt-9">
          <div className="flex flex-wrap items-baseline justify-between gap-3 label text-on-brand">
            <span>[ {formatDate(d.today, { weekday: "long", day: "numeric", month: "long" })} ]</span>
            <span>[ {all ? `${org.name} · all brands` : viewName(brand)} ]</span>
          </div>
          <h1 id="greeting" className="mt-10 font-display text-[2.75rem] font-medium leading-[1.0] tracking-[-0.045em] text-highlight md:text-[4.5rem]">
            {greeting(now)}, <em className="moment">{first}.</em>
          </h1>
          <p className="mt-5 max-w-[60ch] text-md text-on-brand">{scope}: {summary}</p>
        </div>
        <nav aria-label="At a glance" className="border-t border-brand-line">
          <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
            {pulse.map((item) => (
              <li key={item.label} className="border-b border-brand-line sm:border-r last:border-r-0">
                <Link href={item.href} className="group block px-6 py-6 md:px-10 lg:px-8">
                  <span className="flex items-start gap-1 font-display text-[2.75rem] font-medium leading-none tracking-[-0.045em] tabular-nums text-highlight md:text-[3.5rem]">
                    {item.value}
                    {item.alert && <span className="mt-1 text-xs tracking-normal text-on-brand" aria-label="needs attention">●</span>}
                  </span>
                  <span className="mt-3 block label text-on-brand group-hover:underline">{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </section>

      <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="flex flex-col gap-14 lg:col-span-7">
          <Section label="Focus" index={1} action={<TextLink href="/tasks">All tasks</TextLink>}>
            {d.focus.length === 0 && <p className="py-6 text-sm text-muted">Nothing needs attention right now.</p>}
            <ol className="mt-1 divide-y divide-line bg-surface-muted px-6 empty:hidden">
              {d.focus.map((t) => (
                <li key={t.id} className="flex items-start gap-4 py-4">
                  <span className="pt-1"><TaskStatusIndicator status={t.status} hideLabel /></span>
                  <div className="min-w-0 flex-1">
                    <Link href={`/w/${t.workspace_id}`} className="font-medium text-ink hover:underline">{t.title}</Link>
                    <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
                      {all && <span>{t.brand_name}</span>}
                      <span>{t.workspace_name}</span>
                      <PriorityLabel priority={t.priority} />
                      {t.status === "blocked" && <span className="text-danger">Blocked</span>}
                    </p>
                  </div>
                  <DueLabel date={t.due_date} today={d.today} />
                </li>
              ))}
            </ol>
          </Section>

          <Section label="Team" index={2} action={<TextLink href="/team">Everyone&apos;s tasks</TextLink>}>
            <table className="w-full border-collapse text-left text-sm">
              <caption className="sr-only">Open tasks by person</caption>
              <thead>
                <tr>
                  <th scope="col" className="py-2 pr-3 label text-muted">Person</th>
                  <th scope="col" className="py-2 pr-3 text-right label text-muted">Open</th>
                  <th scope="col" className="py-2 pr-3 text-right label text-muted">This week</th>
                  <th scope="col" className="py-2 text-right label text-muted">Overdue</th>
                </tr>
              </thead>
              <tbody>
                {d.people.filter((p) => all || p.open.length > 0).map((p) => (
                  <tr key={p.id} className="border-t border-line">
                    <th scope="row" className="py-3 pr-3 text-left font-normal">
                      <Link href={`/team#${p.id}`} className="font-medium text-ink hover:underline">{p.name}</Link>
                      <span className="block text-xs text-muted">{p.role}</span>
                    </th>
                    <td className="py-3 pr-3 text-right font-display text-lg tabular-nums text-ink">{p.open.length}</td>
                    <td className="py-3 pr-3 text-right font-display text-lg tabular-nums text-ink">{p.due_week}</td>
                    <td className={`py-3 text-right font-display text-lg tabular-nums ${p.overdue > 0 ? "text-danger" : "text-ink"}`}>
                      {p.overdue}
                      {p.overdue > 0 && <span className="sr-only"> (needs attention)</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Section>

          <Section label="Objectives" index={3} action={<TextLink href="/objectives">All objectives</TextLink>}>
            <ul className="divide-y divide-line">
              {d.objectives.map((g) => (
                <li key={g.id} className="grid gap-3 py-5 sm:grid-cols-[1fr_12rem] sm:items-center sm:gap-8">
                  <div className="min-w-0">
                    <p className="font-display text-xl font-medium leading-snug tracking-[-0.025em]">{g.title}</p>
                    <p className="mt-1 text-sm text-muted">
                      {all && `${g.brand_name} · `}{g.workspace_name} · by {formatDate(g.target_date, { day: "numeric", month: "short", year: "numeric" })}
                    </p>
                  </div>
                  <Progress done={g.tasks_done} total={g.tasks_total} label={`Progress on ${g.title}`} />
                </li>
              ))}
            </ul>
          </Section>

          <Section label="Assistant" index={4}>
            <div className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-[48ch] text-muted">Talk through upcoming content and campaigns with an AI assistant that knows your objectives and tasks.</p>
              <ButtonLink variant="primary" href="/assistant">Open the assistant</ButtonLink>
            </div>
          </Section>
        </div>

        <div className="flex flex-col gap-14 lg:col-span-5">
          <Section label="Coming up" index={5}>
            <ul>
              {d.upcoming.map((u) => (
                <li key={u.id} className="grid grid-cols-[5.5rem_1fr] gap-4 border-b border-line py-3.5 last:border-0">
                  <time dateTime={u.due_date!} className="text-xs uppercase tabular-nums leading-6 text-muted">
                    {relativeDay(u.due_date!, d.today).length <= 9 ? relativeDay(u.due_date!, d.today) : formatDate(u.due_date!, { day: "numeric", month: "short" })}
                  </time>
                  <div className="min-w-0">
                    <p className="truncate text-base text-ink">{u.title}</p>
                    <p className="text-sm text-muted">{all ? `${u.brand_name} · ${u.workspace_name}` : u.workspace_name}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Section>

          <Section label="Brands" index={6}>
            <ul>
              {d.brands.map((b) => (
                <li key={b.id} className="flex items-center justify-between gap-4 border-b border-line py-3 last:border-0">
                  <div className="min-w-0">
                    <p className="font-medium text-ink">{b.name}</p>
                    <p className="text-sm text-muted">
                      {plural(b.open_tasks, "open task")}
                      {b.overdue > 0 && <span className="text-danger"> · {b.overdue} overdue</span>}
                      {` · ${plural(b.objectives, "objective")}`}
                    </p>
                  </div>
                  {all && (
                    <form action={setBrand}>
                      <input type="hidden" name="brand" value={b.id} />
                      <button type="submit" className="min-h-10 shrink-0 rounded-pill border border-line-strong px-4 text-sm text-ink hover:bg-surface-muted">
                        View<span className="sr-only"> {b.name} only</span>
                      </button>
                    </form>
                  )}
                </li>
              ))}
            </ul>
            {!all && (
              <form action={setBrand} className="pt-3">
                <input type="hidden" name="brand" value="all" />
                <button type="submit" className="text-sm font-medium text-ink underline underline-offset-4 hover:text-muted">Show all brands</button>
              </form>
            )}
          </Section>

          <Section label="Workspaces" index={7} action={<TextLink href="/workspaces">All workspaces</TextLink>}>
            <ul>
              {d.spaces.map((w) => (
                <li key={w.id} className="border-b border-line last:border-0">
                  <Link href={`/w/${w.id}`} className="group flex items-baseline justify-between gap-4 py-3.5">
                    <span className="font-medium text-ink group-hover:underline">{w.name}</span>
                    <span className="shrink-0 text-sm text-muted">
                      {plural(w.open_tasks, "open task")}
                      {w.active_objectives > 0 && ` · ${plural(w.active_objectives, "objective")}`}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Section>

          <Section label="Activity" index={8}>
            {d.activity.length === 0 && <p className="py-4 text-sm text-muted">Nothing completed yet.</p>}
            <ul className="flex flex-col gap-4 pt-2 empty:hidden">
              {d.activity.map((a) => (
                <li key={a.title} className="text-sm leading-relaxed">
                  <span className="text-ink">{a.actor}</span> <span className="text-muted">{a.verb}</span> <span className="text-ink">{a.title}</span>
                  <span className="block text-xs text-muted">{ago(a.hours_ago)} · {all ? `${a.brand_name} · ` : ""}{a.workspace_name}</span>
                </li>
              ))}
            </ul>
          </Section>
        </div>
      </div>
      <p className="mt-16 text-xs text-muted">Team demo: Te Puia&apos;s name and brand names are real; every task, objective and figure here is test data. Nothing you do is saved.</p>
    </>
  );
}
