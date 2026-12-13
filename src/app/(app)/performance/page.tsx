import { BrandLabel, shortBrand } from "@/components/channel-bits";
import { ScrollArea, EmptyState, EvidenceLegend, EvidenceTag, PageHeader, Panel, Tabs, Tag, cx, tableClass, tdClass, thClass } from "@/components/ui";
import { currentBrand, demoView } from "@/lib/demo/brand";
import { channelRows, KPIS, recommendations, type Kpi } from "@/lib/demo/channels";
import { viewName } from "@/lib/demo/data";

export const metadata = { title: "Performance & insights · Te Puia Group" };

/*
  Performance & insights: objectives and their KPIs, channel results and recommendations.
  SAMPLE figures (src/lib/demo/channels.ts). Revenue an ad platform claims is kept in its own column
  and never added to verified revenue (owner decision, seven-agent architecture).
*/
const STATE_STYLE: Record<Kpi["state"], string> = {
  "On track": "text-success",
  "At risk": "text-warning",
  "Off track": "text-danger font-medium",
};
const money = (n: number | null) => (n === null ? "—" : `$${n.toLocaleString("en-NZ")}`);

export default async function PerformancePage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const tab = (await searchParams).tab ?? "objectives";
  const brand = await currentBrand();
  const all = brand === "all";
  const d = await demoView(brand);
  const rows = channelRows(brand);
  const recs = recommendations(brand);

  return (
    <>
      <PageHeader
        title="Performance & insights"
        description={`How ${all ? "each brand" : viewName(brand)} is tracking against its objectives, and what's driving it.`}
      />
      <EvidenceLegend />
      <Tabs base="/performance" current={tab} label="Performance sections" tabs={[
        { id: "objectives", label: "Objectives and KPIs", count: d.objectives.length },
        { id: "channels", label: "Channels", count: rows.length },
        { id: "recommendations", label: "Recommendations", count: recs.length },
      ]} />

      {tab === "objectives" && (
        <ul aria-label="Objectives and their KPIs" className="flex flex-col gap-4">
          {d.objectives.map((o) => {
            const kpis = KPIS[o.id] ?? [];
            return (
              <li key={o.id}>
                <article aria-labelledby={`obj-${o.id}`} className="rounded-xl border border-line bg-surface p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      {all && <BrandLabel brand={o.brand_id} />}
                      <h2 id={`obj-${o.id}`} className="mt-1 font-display text-lg text-ink">{o.title}</h2>
                    </div>
                    <p className="text-sm text-muted">Owner: {o.owner_name}</p>
                  </div>
                  <ScrollArea label={`KPIs for ${o.title}`} className="mt-3">
                    <table className={tableClass}>
                      <caption className="sr-only">KPIs for {o.title} (sample)</caption>
                      <thead>
                        <tr><th className={thClass}>KPI</th><th className={thClass}>Target</th><th className={thClass}>Current</th><th className={thClass}>Source</th><th className={thClass}>Evidence</th><th className={thClass}>Status</th></tr>
                      </thead>
                      <tbody>
                        {kpis.map((k) => (
                          <tr key={k.name}>
                            <td className={tdClass}>{k.name}</td>
                            <td className={`${tdClass} tabular-nums`}>{k.target}</td>
                            <td className={`${tdClass} tabular-nums font-medium`}>{k.current}</td>
                            <td className={`${tdClass} text-sm text-muted`}>{k.source}<br />{k.period}</td>
                            <td className={tdClass}><EvidenceTag evidence={k.evidence} /></td>
                            <td className={cx(tdClass, "text-sm", STATE_STYLE[k.state])}>{k.state}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </ScrollArea>
                </article>
              </li>
            );
          })}
        </ul>
      )}

      {tab === "channels" && (
        <Panel title="Channels, last 28 days (sample)">
          <ScrollArea label="Channels table" className="rounded-lg border border-line bg-surface px-4">
            <table className={tableClass}>
              <caption className="sr-only">Spend, platform-claimed revenue and verified revenue by channel, last 28 days (sample)</caption>
              <thead>
                <tr>
                  {all && <th className={thClass}>Brand</th>}
                  <th className={thClass}>Channel</th>
                  <th className={thClass}>Spend</th>
                  <th className={thClass}>Platform says <EvidenceTag evidence="platform_reported" /></th>
                  <th className={thClass}>Verified bookings revenue <EvidenceTag evidence="measured" /></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={`${r.brand}-${r.channel}`}>
                    {all && <td className={tdClass}>{shortBrand(r.brand)}</td>}
                    <td className={tdClass}>{r.channel}{r.note && <span className="block text-xs text-muted">{r.note}</span>}</td>
                    <td className={`${tdClass} tabular-nums`}>{money(r.spend)}</td>
                    <td className={`${tdClass} tabular-nums`}>{money(r.claimed)}</td>
                    <td className={`${tdClass} tabular-nums font-medium`}>{money(r.verified)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ScrollArea>
          <p className="mt-3 px-1 text-sm text-muted">
            What a platform says it drove is never added to verified revenue. Verified revenue is bookings the booking system links to the channel.
          </p>
        </Panel>
      )}

      {tab === "recommendations" && (
        <Panel title="Recommendations">
          {recs.length === 0 && <EmptyState>No recommendations for this brand yet.</EmptyState>}
          <ul className="flex flex-col gap-2">
            {recs.map((r) => (
              <li key={r.id} className="rounded-lg border border-line bg-surface px-4 py-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h2 className="text-ink">{r.title}</h2>
                  <Tag className={r.status === "Waiting for approval" ? "border-warning text-warning" : undefined}>{r.status}</Tag>
                </div>
                <p className="mt-1 text-sm text-muted">{r.why}</p>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted">
                  {all && <BrandLabel brand={r.brand} />}
                  <span>{r.impact}</span>
                  <EvidenceTag evidence="estimated" />
                  <span>Approver: {r.approver}</span>
                  {r.cultural && <Tag>Also needs cultural approval</Tag>}
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-3 px-1 text-sm text-muted">Sample recommendations. Agents will recommend; people approve. Cultural approval is separate and isn&apos;t replaced by a manager&apos;s.</p>
        </Panel>
      )}
    </>
  );
}
