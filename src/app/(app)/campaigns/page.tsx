import Link from "next/link";
import { BrandLabel } from "@/components/channel-bits";
import { EmptyState, PageHeader, Panel, Tabs, Tag, buttonClass, cx, formatDate } from "@/components/ui";
import { currentBrand, demoView } from "@/lib/demo/brand";
import { campaignName, campaigns, content, keyDatesIn, type ContentStatus } from "@/lib/demo/channels";
import { addDays, viewName } from "@/lib/demo/data";

export const metadata = { title: "Campaigns & content · Te Puia Group" };

/*
  Campaigns & content: a month calendar (content plus key dates), campaigns linked to objectives, and the
  content bank by production stage. SAMPLE content and campaigns (src/lib/demo/channels.ts). Key dates
  are New Zealand public holidays with fixed dates.
*/
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const STAGES: ContentStatus[] = ["Idea", "Drafting", "In review", "Scheduled", "Published"];
const isMonth = (v?: string) => !!v && /^\d{4}-(0[1-9]|1[0-2])$/.test(v);
function shiftMonth(month: string, by: number) {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + by, 1));
  return d.toISOString().slice(0, 7);
}
const monthLabel = (month: string) => new Intl.DateTimeFormat("en-NZ", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${month}-01T00:00:00Z`));

export default async function CampaignsPage({ searchParams }: { searchParams: Promise<{ tab?: string; month?: string }> }) {
  const sp = await searchParams;
  const tab = sp.tab ?? "calendar";
  const brand = await currentBrand();
  const all = brand === "all";
  const d = await demoView(brand);
  const month = isMonth(sp.month) ? sp.month! : d.today.slice(0, 7);
  const items = content(brand, d.today);
  const camps = campaigns(brand, d.today);
  const keyDates = keyDatesIn(month);

  // Calendar cells: from the Monday on or before the 1st, to fill whole weeks.
  const first = `${month}-01`;
  const lead = (new Date(`${first}T00:00:00Z`).getUTCDay() + 6) % 7;
  const start = addDays(first, -lead);
  const next = `${shiftMonth(month, 1)}-01`;
  const days: string[] = [];
  for (let day = start; day < next || days.length % 7 !== 0; day = addDays(day, 1)) days.push(day);
  const weeks = Array.from({ length: days.length / 7 }, (_, i) => days.slice(i * 7, i * 7 + 7));
  const inMonth = items.filter((k) => k.date?.startsWith(month)).sort((a, b) => a.date!.localeCompare(b.date!));
  const agenda = [...new Set([...inMonth.map((k) => k.date!), ...keyDates.map((k) => k.date)])].sort();

  return (
    <>
      <PageHeader
        title="Campaigns & content"
        description={`What ${all ? "every brand" : viewName(brand)} is publishing, and the campaigns it belongs to.`}
      />
      <Tabs base="/campaigns" current={tab} label="Campaigns and content sections" tabs={[
        { id: "calendar", label: "Calendar" },
        { id: "campaigns", label: "Campaigns", count: camps.length },
        { id: "bank", label: "Content bank", count: items.length },
      ]} />

      {tab === "calendar" && (
        <section aria-labelledby="month">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 id="month" className="font-display text-xl text-ink">{monthLabel(month)}</h2>
            <div className="flex gap-2">
              <Link className={buttonClass("secondary", "sm")} href={`/campaigns?month=${shiftMonth(month, -1)}`}>
                <span aria-hidden="true">←</span> {monthLabel(shiftMonth(month, -1))}
              </Link>
              <Link className={buttonClass("secondary", "sm")} href="/campaigns">This month</Link>
              <Link className={buttonClass("secondary", "sm")} href={`/campaigns?month=${shiftMonth(month, 1)}`}>
                {monthLabel(shiftMonth(month, 1))} <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>

          <div className="hidden overflow-hidden rounded-xl border border-line bg-surface md:block">
            <table className="w-full table-fixed border-collapse text-left">
              <caption className="sr-only">Content and key dates in {monthLabel(month)}</caption>
              <thead>
                <tr>{WEEKDAYS.map((w) => <th key={w} scope="col" className="border-b border-line px-2 py-2 text-xs font-normal text-muted">{w}</th>)}</tr>
              </thead>
              <tbody>
                {weeks.map((week) => (
                  <tr key={week[0]}>
                    {week.map((day) => {
                      const other = !day.startsWith(month);
                      const keys = keyDates.filter((k) => k.date === day);
                      const posts = items.filter((k) => k.date === day);
                      return (
                        <td key={day} className={cx("h-28 border-b border-r border-line p-1.5 align-top last:border-r-0", other && "bg-surface-muted")}>
                          <span className={cx("inline-grid size-6 place-items-center rounded-full text-xs tabular-nums", day === d.today ? "bg-action text-on-action" : other ? "text-muted" : "text-ink")}>
                            {Number(day.slice(8))}
                          </span>
                          {day === d.today && <span className="sr-only"> (today)</span>}
                          <ul className="mt-1 flex flex-col gap-1">
                            {keys.map((k) => <li key={k.name} className="rounded border border-warning px-1 text-[0.7rem] leading-snug text-warning">{k.name}</li>)}
                            {posts.map((p) => (
                              <li key={p.id} className="flex items-start gap-1 rounded bg-surface-muted px-1 text-[0.7rem] leading-snug text-ink">
                                <BrandLabel brand={p.brand} className="sr-only" />
                                <span className="truncate" title={`${p.title} · ${p.channel} · ${p.status}`}>{p.title}</span>
                              </li>
                            ))}
                          </ul>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="md:hidden">
            {agenda.length === 0 ? <EmptyState>Nothing planned this month.</EmptyState> : (
              <ul aria-label={`Content and key dates in ${monthLabel(month)}`} className="flex flex-col gap-2">
                {agenda.map((day) => (
                  <li key={day} className="rounded-lg border border-line bg-surface px-4 py-3">
                    <p className="text-sm font-medium text-ink">{formatDate(day)}</p>
                    <ul className="mt-1 flex flex-col gap-1 text-sm">
                      {keyDates.filter((k) => k.date === day).map((k) => <li key={k.name} className="text-warning">{k.name} (public holiday)</li>)}
                      {inMonth.filter((k) => k.date === day).map((k) => <li key={k.id} className="text-ink">{k.title} <span className="text-muted">· {k.channel} · {k.status}</span></li>)}
                    </ul>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <p className="mt-3 flex flex-wrap items-center gap-3 text-sm text-muted">
            <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="inline-block h-3 w-5 rounded border border-warning" /> Key date (public holiday)</span>
            <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="inline-block h-3 w-5 rounded bg-surface-muted" /> Planned content</span>
            <span>Sample content.</span>
          </p>
        </section>
      )}

      {tab === "campaigns" && (
        <Panel title="Campaigns">
          {camps.length === 0 ? <EmptyState>No campaigns for this brand yet.</EmptyState> : (
            <ul className="flex flex-col gap-2">
              {camps.map((c) => {
                const objective = d.objectives.find((o) => o.id === c.objective);
                const pieces = items.filter((k) => k.campaign === c.id);
                return (
                  <li key={c.id} className="rounded-lg border border-line bg-surface px-4 py-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h2 className="font-medium text-ink">{c.name}</h2>
                      <Tag className={c.status === "Live" ? "border-success text-success" : undefined}>{c.status}</Tag>
                    </div>
                    <p className="mt-1 text-sm text-muted">
                      {formatDate(c.startDate, { day: "numeric", month: "short" })} to {formatDate(c.endDate, { day: "numeric", month: "short", year: "numeric" })} · {c.channels}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted">
                      {all && <BrandLabel brand={c.brand} />}
                      {objective && <span>Objective: <Link className="text-accent-ink underline decoration-line underline-offset-4 hover:decoration-current" href={`/plan?objective=${objective.id}`}>{objective.title}</Link></span>}
                      <span>{pieces.length} content {pieces.length === 1 ? "piece" : "pieces"}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
      )}

      {tab === "bank" && (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          {STAGES.map((stage) => {
            const list = items.filter((k) => k.status === stage);
            return (
              <Panel key={stage} title={`${stage} (${list.length})`} id={`stage-${stage.toLowerCase().replace(/\s/g, "-")}`}>
                {list.length === 0 ? <p className="px-1 text-sm text-muted">Nothing here.</p> : (
                  <ul className="flex flex-col gap-2">
                    {list.map((k) => (
                      <li key={k.id} className="rounded-lg border border-line bg-surface px-3 py-2.5">
                        <p className="text-sm text-ink">{k.title}</p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
                          {all && <BrandLabel brand={k.brand} />}
                          <Tag>{k.channel}</Tag>
                          <span>{k.date ? formatDate(k.date, { day: "numeric", month: "short" }) : "No date"}</span>
                          <span>{k.owner}</span>
                          {campaignName(k.campaign) && <span>· {campaignName(k.campaign)}</span>}
                          {k.cultural && <Tag className="border-warning text-warning">Cultural review</Tag>}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </Panel>
            );
          })}
        </div>
      )}
    </>
  );
}
