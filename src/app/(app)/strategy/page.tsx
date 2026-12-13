import { ObjectiveCards } from "@/components/demo-lists";
import { PageHeader, Panel, StatCard } from "@/components/ui";
import { currentBrand } from "@/lib/demo/brand";
import { demoData, viewName } from "@/lib/demo/data";

export const metadata = { title: "Strategy · Te Puia Group" };

/* Strategy: the objectives each brand is working towards. Strategy documents and plans come in a later step. */
export default async function StrategyPage() {
  const brand = await currentBrand();
  const all = brand === "all";
  const d = demoData(undefined, brand);
  const linked = d.objectives.reduce((n, o) => n + o.tasks_total, 0);
  const done = d.objectives.reduce((n, o) => n + o.tasks_done, 0);
  return (
    <>
      <PageHeader
        title="Strategy"
        description={all ? "What each brand across the Group is working towards." : `What ${viewName(brand)} is working towards.`}
      />
      <ul aria-label="At a glance" className="grid grid-cols-2 gap-3 md:grid-cols-3">
        <li><StatCard label="Active objectives" value={d.objectives.filter((o) => o.status === "active").length} /></li>
        <li><StatCard label="Tasks linked to objectives" value={linked} /></li>
        <li><StatCard label="Linked tasks done" value={done} note={linked ? `${Math.round((done / linked) * 100)}% of linked tasks` : undefined} /></li>
      </ul>
      <Panel title="Objectives" className="mt-6">
        <ObjectiveCards objectives={d.objectives} showBrand={all} empty="No objectives for this brand yet." />
      </Panel>
      <p className="mt-6 text-sm text-muted">Progress is the share of linked tasks that are done. Strategy documents, plans and KPIs arrive in a later step of the demo. Sample data.</p>
    </>
  );
}
