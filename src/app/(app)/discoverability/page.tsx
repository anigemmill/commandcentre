import { CardList, FindingCard, SeverityTag, shortBrand } from "@/components/channel-bits";
import { TaskList } from "@/components/demo-lists";
import { ReportImporter } from "@/components/findable-reports";
import { ScrollArea, ButtonLink, EvidenceTag, InfoNote, PageHeader, Panel, StatCard, Tabs, Tag, tableClass, tdClass, thClass } from "@/components/ui";
import { currentBrand, demoView } from "@/lib/demo/brand";
import { discoverability } from "@/lib/demo/channels";
import { viewName } from "@/lib/demo/data";

export const metadata = { title: "Discoverability · Te Puia Group" };

/*
  Discoverability: is each brand found, understood and recommended in search and AI answers?
  Findable does the analysis (product boundary); this page shows its findings next to the team's work.
  SAMPLE findings and figures (src/lib/demo/channels.ts). Findable PDF import is real.
*/
const SEV = { High: 0, Medium: 1, Low: 2 } as const;

export default async function DiscoverabilityPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const tab = (await searchParams).tab ?? "overview";
  const brand = await currentBrand();
  const all = brand === "all";
  const d = await demoView(brand);
  const { findings, metrics } = discoverability(brand, d.today);
  const sorted = [...findings].sort((a, b) => SEV[a.severity] - SEV[b.severity] || a.daysAgo - b.daysAgo);
  const ai = sorted.filter((f) => f.kind === "AI search");
  const seo = sorted.filter((f) => f.kind !== "AI search");
  const tasks = d.tasks.filter((t) => t.status !== "done" && (t.area === "AI discoverability" || t.area === "Website"));
  const mentions = metrics.reduce((n, m) => n + m.aiMentions, 0);
  const prompts = metrics.reduce((n, m) => n + m.aiPrompts, 0);
  const clicks = metrics.reduce((n, m) => n + m.clicks28, 0);
  const issues = metrics.reduce((n, m) => n + m.issues, 0);

  const finding = (f: (typeof findings)[number]) => (
    <FindingCard title={f.title} detail={f.detail} brand={f.brand} showBrand={all} source={f.source} date={f.date} evidence={f.evidence}
      tags={<><SeverityTag severity={f.severity} /><Tag>{f.kind}</Tag></>} />
  );

  return (
    <>
      <PageHeader
        title="Discoverability"
        description={`Whether ${all ? "each brand" : viewName(brand)} is found, understood and recommended in search and AI answers.`}
        actions={<ButtonLink variant="secondary" href="/assistant">Ask the assistant</ButtonLink>}
      />
      <Tabs base="/discoverability" current={tab} label="Discoverability sections" tabs={[
        { id: "overview", label: "Overview" },
        { id: "ai", label: "AI search", count: ai.length },
        { id: "seo", label: "SEO and site", count: seo.length },
        { id: "reports", label: "Findable reports" },
        { id: "tasks", label: "Tasks", count: tasks.length },
      ]} />

      {tab === "overview" && (
        <>
          <ul aria-label="At a glance (sample)" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <li><StatCard label="Named in AI answers" value={`${mentions} of ${prompts}`} note={<>Sample prompts · <EvidenceTag evidence="platform_reported" /></>} /></li>
            <li><StatCard label="Search clicks, 28 days" value={clicks.toLocaleString("en-NZ")} note={<>Search Console · <EvidenceTag evidence="platform_reported" /></>} /></li>
            <li><StatCard label="Open findings" value={findings.length} alert={findings.some((f) => f.severity === "High")} note={`${findings.filter((f) => f.severity === "High").length} high priority`} /></li>
            <li><StatCard label="Site issues found" value={issues} note="Latest Findable report" /></li>
          </ul>
          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <Panel title="Highest-priority tasks">
              <TaskList tasks={tasks.slice(0, 5)} today={d.today} showBrand={all} compact empty="No open discoverability tasks." />
            </Panel>
            <Panel title="Latest findings">
              <CardList label="Latest findings" items={sorted.slice(0, 4)} render={finding} empty="No findings for this brand." />
            </Panel>
          </div>
        </>
      )}

      {tab === "ai" && (
        <div className="grid gap-4 lg:grid-cols-5">
          <Panel title="Findings" className="lg:col-span-3">
            <CardList label="AI search findings" items={ai} render={finding} empty="No AI search findings." />
          </Panel>
          <Panel title="Named in AI answers, by brand" className="lg:col-span-2">
            <ScrollArea label="AI answers by brand table" className="rounded-lg border border-line bg-surface px-4">
              <table className={tableClass}>
                <caption className="sr-only">How often each brand is named in AI answers to sample prompts</caption>
                <thead><tr><th className={thClass}>Brand</th><th className={thClass}>Named</th><th className={thClass}>Share</th></tr></thead>
                <tbody>
                  {metrics.map((m) => (
                    <tr key={m.brand}>
                      <td className={tdClass}>{shortBrand(m.brand)}</td>
                      <td className={`${tdClass} tabular-nums`}>{m.aiMentions} of {m.aiPrompts}</td>
                      <td className={`${tdClass} tabular-nums`}>{Math.round((m.aiMentions / m.aiPrompts) * 100)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </ScrollArea>
            <p className="mt-3 px-1 text-sm text-muted">From Findable&apos;s latest report (sample). <EvidenceTag evidence="platform_reported" /></p>
          </Panel>
        </div>
      )}

      {tab === "seo" && (
        <div className="grid gap-4 lg:grid-cols-5">
          <Panel title="Findings" className="lg:col-span-3">
            <CardList label="SEO and site findings" items={seo} render={finding} empty="No SEO or site findings." />
          </Panel>
          <Panel title="Search, by brand" className="lg:col-span-2">
            <ScrollArea label="Search by brand table" className="rounded-lg border border-line bg-surface px-4">
              <table className={tableClass}>
                <caption className="sr-only">Search clicks and average position for each brand, last 28 days</caption>
                <thead><tr><th className={thClass}>Brand</th><th className={thClass}>Clicks</th><th className={thClass}>Avg position</th></tr></thead>
                <tbody>
                  {metrics.map((m) => (
                    <tr key={m.brand}>
                      <td className={tdClass}>{shortBrand(m.brand)}</td>
                      <td className={`${tdClass} tabular-nums`}>{m.clicks28.toLocaleString("en-NZ")}</td>
                      <td className={`${tdClass} tabular-nums`}>{m.avgPosition.toFixed(1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </ScrollArea>
            <p className="mt-3 px-1 text-sm text-muted">Search Console, last 28 days (sample). <EvidenceTag evidence="platform_reported" /></p>
          </Panel>
        </div>
      )}

      {tab === "reports" && (
        <div className="grid gap-4 lg:grid-cols-5">
          <Panel title="Import a Findable report" className="lg:col-span-3">
            <div className="rounded-lg border border-line bg-surface p-4"><ReportImporter /></div>
          </Panel>
          <Panel title="How it works" className="lg:col-span-2">
            <ol className="flex list-decimal flex-col gap-2 rounded-lg border border-line bg-surface py-3 pl-9 pr-4 text-ink">
              <li>Download the report from Findable as a PDF.</li>
              <li>Import it here. It stays in this browser tab and is never stored.</li>
              <li>Ask the assistant what to change first, or to plan content for the gaps.</li>
            </ol>
            <p className="mt-3 px-1 text-sm text-muted">Only import a report the business has agreed can be used this way. When Findable is connected, findings arrive automatically.</p>
          </Panel>
        </div>
      )}

      {tab === "tasks" && (
        <Panel title="Discoverability and website tasks">
          <TaskList tasks={tasks} today={d.today} showBrand={all} empty="No open discoverability tasks." />
        </Panel>
      )}

      {tab !== "reports" && tab !== "tasks" && (
        <InfoNote className="mt-6">Findings and figures are sample data. Findable does the analysis; Command Centre shows its findings next to the team&apos;s work.</InfoNote>
      )}
    </>
  );
}
