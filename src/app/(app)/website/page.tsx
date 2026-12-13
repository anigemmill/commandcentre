import { shortBrand } from "@/components/channel-bits";
import { TaskList } from "@/components/demo-lists";
import { ScrollArea, EvidenceTag, PageHeader, Panel, StatCard, Tag, cx, tableClass, tdClass, thClass } from "@/components/ui";
import { currentBrand, demoView } from "@/lib/demo/brand";
import { website, type KeyPage } from "@/lib/demo/channels";
import { brands, viewName } from "@/lib/demo/data";

export const metadata = { title: "Website & digital · Te Puia Group" };

/*
  Website & digital: traffic, conversion and speed for each brand's site, key pages and traffic sources.
  SAMPLE figures (src/lib/demo/channels.ts). GA4 figures are platform-reported; lab speed tests measured.
*/
const PAGE_STYLE: Record<KeyPage["status"], string> = { Healthy: "border-success text-success", "Needs work": "border-warning text-warning", Broken: "border-danger text-danger" };

export default async function WebsitePage() {
  const brand = await currentBrand();
  const all = brand === "all";
  const d = await demoView(brand);
  const { sites, pages, sources } = website(brand);
  const sessions = sites.reduce((n, s) => n + s.sessions28, 0);
  const tasks = d.tasks.filter((t) => t.status !== "done" && t.area === "Website");
  const order = brands.map((b) => b.id).filter((id) => sites.some((s) => s.brand === id));

  return (
    <>
      <PageHeader
        title="Website & digital"
        description={`How ${all ? "each brand's website" : `${viewName(brand)}'s website`} is performing. Sample figures for the demo.`}
      />
      <ul aria-label="At a glance (sample)" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <li><StatCard label="Visits, last 28 days" value={sessions.toLocaleString("en-NZ")} note={<>GA4 · <EvidenceTag evidence="platform_reported" /></>} /></li>
        <li><StatCard label="Key pages needing work" value={pages.filter((p) => p.status !== "Healthy").length} alert={pages.some((p) => p.status === "Broken")} note={`of ${pages.length} key pages`} /></li>
        <li><StatCard label="Open website tasks" value={tasks.length} href="/tasks?area=Website" /></li>
        <li><StatCard label="Slowest mobile load" value={`${Math.max(...sites.map((s) => s.speed)).toFixed(1)}s`} note={<>Lab test · <EvidenceTag evidence="measured" /></>} /></li>
      </ul>

      <Panel title="Sites, last 28 days" className="mt-6">
        <ScrollArea label="Sites table" className="rounded-lg border border-line bg-surface px-4">
          <table className={tableClass}>
            <caption className="sr-only">Visits, change, booking or enquiry rate, mobile share and mobile load time per site (sample)</caption>
            <thead>
              <tr>
                <th className={thClass}>Site</th><th className={thClass}>Visits</th><th className={thClass}>Change</th>
                <th className={thClass}>Book or enquire</th><th className={thClass}>On mobile</th><th className={thClass}>Mobile load</th>
              </tr>
            </thead>
            <tbody>
              {sites.map((s) => (
                <tr key={s.brand}>
                  <td className={tdClass}>{shortBrand(s.brand)}</td>
                  <td className={`${tdClass} tabular-nums`}>{s.sessions28.toLocaleString("en-NZ")}</td>
                  <td className={cx(tdClass, "tabular-nums", s.change < 0 ? "text-danger" : "text-success")}>{s.change > 0 ? "+" : ""}{s.change}%</td>
                  <td className={`${tdClass} tabular-nums`}>{s.conversion.toFixed(1)}%</td>
                  <td className={`${tdClass} tabular-nums`}>{s.mobileShare}%</td>
                  <td className={`${tdClass} tabular-nums`}>{s.speed.toFixed(1)}s</td>
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollArea>
        <p className="mt-3 flex flex-wrap items-center gap-2 px-1 text-sm text-muted">
          Visits, change, rates and mobile share: GA4 <EvidenceTag evidence="platform_reported" /> Mobile load: lab speed test <EvidenceTag evidence="measured" />
        </p>
      </Panel>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Panel title="Key pages">
          <ul className="flex flex-col gap-2">
            {pages.map((p) => (
              <li key={`${p.brand}-${p.page}`} className="flex items-start justify-between gap-3 rounded-lg border border-line bg-surface px-4 py-3">
                <div>
                  <p className="text-ink">{all && <span className="text-muted">{shortBrand(p.brand)} · </span>}{p.page}</p>
                  <p className="mt-0.5 text-xs text-muted">{p.views28.toLocaleString("en-NZ")} views{p.note && ` · ${p.note}`}</p>
                </div>
                <Tag className={PAGE_STYLE[p.status]}>{p.status}</Tag>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Where visitors come from">
          <ul className="flex flex-col gap-3">
            {order.map((id) => (
              <li key={id} className="rounded-lg border border-line bg-surface px-4 py-3">
                <p className="text-sm font-medium text-ink">{shortBrand(id)}</p>
                <ul className="mt-2 flex flex-col gap-1.5">
                  {sources.filter((s) => s.brand === id).map((s) => (
                    <li key={s.source} className="grid grid-cols-[8.5rem_1fr_2.5rem] items-center gap-2 text-sm">
                      <span className="text-ink">{s.source}</span>
                      <span aria-hidden="true" className="h-2 rounded-full bg-surface-muted"><span className="block h-2 rounded-full bg-chart-1" style={{ width: `${s.share}%` }} /></span>
                      <span className="text-right tabular-nums text-muted">{s.share}%</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
          <p className="mt-3 flex items-center gap-2 px-1 text-sm text-muted">Share of visits, last 28 days. GA4 <EvidenceTag evidence="platform_reported" /></p>
        </Panel>
      </div>

      <Panel title="Website tasks" className="mt-6">
        <TaskList tasks={tasks} today={d.today} showBrand={all} empty="No open website tasks." />
      </Panel>
    </>
  );
}
