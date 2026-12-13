import { CardList, FindingCard } from "@/components/channel-bits";
import { ButtonLink, EvidenceLegend, PageHeader, Panel, Tabs, Tag } from "@/components/ui";
import { currentBrand, demoView } from "@/lib/demo/brand";
import { insights, type InsightKind } from "@/lib/demo/channels";
import { viewName } from "@/lib/demo/data";

export const metadata = { title: "Intelligence · Te Puia Group" };

/*
  Intelligence: market, competitor, visitor and trend insight, each with its source, date, evidence class
  and confidence. SAMPLE insights (src/lib/demo/channels.ts); competitors are described, not named.
*/
const KINDS: InsightKind[] = ["Market", "Competitor", "Visitor", "Trend"];

export default async function IntelligencePage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const tab = (await searchParams).tab ?? "all";
  const brand = await currentBrand();
  const all = brand === "all";
  const d = await demoView(brand);
  const list = insights(brand, d.today).sort((a, b) => a.daysAgo - b.daysAgo);
  const shown = tab === "all" ? list : list.filter((i) => i.kind.toLowerCase() === tab);

  return (
    <>
      <PageHeader
        title="Intelligence"
        description={`What's happening around ${all ? "the Group" : viewName(brand)}: the market, competitors, visitors and trends.`}
        actions={<ButtonLink variant="secondary" href="/assistant">Ask the assistant</ButtonLink>}
      />
      <EvidenceLegend />
      <Tabs base="/intelligence" current={tab} label="Kinds of insight" tabs={[
        { id: "all", label: "All", count: list.length },
        ...KINDS.map((k) => ({ id: k.toLowerCase(), label: k, count: list.filter((i) => i.kind === k).length })),
      ]} />
      <Panel title={tab === "all" ? "Latest insight" : `${KINDS.find((k) => k.toLowerCase() === tab) ?? "Latest"} insight`}>
        <CardList
          label="Insights"
          items={shown}
          empty="No insight of this kind yet."
          render={(i) => (
            <FindingCard title={i.title} detail={i.summary} brand={i.brand} source={i.source} date={i.date} evidence={i.evidence}
              tags={<><Tag>{i.kind}</Tag><span className="text-xs text-muted">Confidence: {i.confidence}</span></>} />
          )}
        />
      </Panel>
      <p className="mt-6 text-sm text-muted">Sample insight. When the Intelligence &amp; Research and Visitor &amp; Customer agents run, their findings appear here each morning.</p>
    </>
  );
}
