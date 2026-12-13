import Link from "next/link";
import { BrandLabel } from "@/components/channel-bits";
import { ScrollArea, EmptyState, PageHeader, Panel, cx, tableClass, tdClass, thClass } from "@/components/ui";
import { currentBrand, demoView } from "@/lib/demo/brand";
import { CHANNEL_NAMES, CONTRIBUTION, THREAD_STEPS, THREADS, type ThreadStep } from "@/lib/demo/channels";
import { viewName } from "@/lib/demo/data";

export const metadata = { title: "Integrated plan · Te Puia Group" };

/*
  Integrated marketing plan: for each objective, the thread from audience and insight through channels,
  campaigns and content to results and learning, plus which channels lead or support it.
  SAMPLE plan content (src/lib/demo/channels.ts). [CULTURAL REVIEW] marks copy that needs it.
*/
const STEP_STYLE: Record<ThreadStep["state"], string> = {
  Done: "bg-brand text-on-brand border-brand",
  "In progress": "border-brand text-ink bg-surface",
  "Not started": "border-line text-muted bg-surface",
};

export default async function PlanPage({ searchParams }: { searchParams: Promise<{ objective?: string }> }) {
  const brand = await currentBrand();
  const all = brand === "all";
  const d = await demoView(brand);
  const wanted = (await searchParams).objective;
  const selected = d.objectives.find((o) => o.id === wanted) ?? d.objectives[0];
  const thread = selected ? THREADS[selected.id] ?? [] : [];

  return (
    <>
      <PageHeader
        title="Integrated plan"
        description={`How every channel works together on ${all ? "the Group's" : `${viewName(brand)}'s`} objectives.`}
      />
      {!selected ? (
        <EmptyState>No objectives for this brand yet.</EmptyState>
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-12">
            <Panel title="Objectives" className="lg:col-span-4">
              <ul className="flex flex-col gap-2">
                {d.objectives.map((o) => {
                  const active = o.id === selected.id;
                  return (
                    <li key={o.id}>
                      <Link
                        href={`/plan?objective=${o.id}`}
                        aria-current={active ? "true" : undefined}
                        className={cx("block rounded-lg border bg-surface px-4 py-3", active ? "border-ink" : "border-line hover:border-control")}
                      >
                        {all && <BrandLabel brand={o.brand_id} />}
                        <span className={cx("mt-1 block text-ink", active && "font-medium")}>{o.title}</span>
                        <span className="mt-1 block text-xs text-muted">{o.tasks_done} of {o.tasks_total} tasks done · {o.owner_name}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </Panel>

            <Panel title={`Objective thread: ${selected.title}`} id="thread" className="lg:col-span-8">
              <ol className="flex flex-col">
                {THREAD_STEPS.map((step, i) => {
                  const s = thread[i];
                  return (
                    <li key={step} className="relative flex gap-4 pb-4 last:pb-0">
                      {i < THREAD_STEPS.length - 1 && <span aria-hidden="true" className="absolute left-[0.9rem] top-8 h-[calc(100%-2rem)] w-px bg-line" />}
                      <span aria-hidden="true" className={cx("grid size-7 shrink-0 place-items-center rounded-full border text-xs tabular-nums", STEP_STYLE[s?.state ?? "Not started"])}>{i + 1}</span>
                      <div className="flex-1 rounded-lg border border-line bg-surface px-4 py-2.5">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h3 className="font-medium text-ink">{step}</h3>
                          <span className="text-xs text-muted">{s?.state ?? "Not started"}</span>
                        </div>
                        <p className="mt-0.5 text-sm text-ink">{s?.text ?? "Not planned yet."}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </Panel>
          </div>

          <Panel title="Channel contribution" className="mt-6">
            <ScrollArea label="Channel contribution table" className="rounded-lg border border-line bg-surface px-4">
              <table className={tableClass}>
                <caption className="sr-only">Which channels lead and which support each objective</caption>
                <thead>
                  <tr>
                    <th className={thClass}>Objective</th>
                    {CHANNEL_NAMES.map((c) => <th key={c} className={`${thClass} text-center`}>{c}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {d.objectives.map((o) => (
                    <tr key={o.id} className={o.id === selected.id ? "bg-surface-muted" : undefined}>
                      <td className={`${tdClass} min-w-[14rem]`}>{o.title}</td>
                      {CHANNEL_NAMES.map((c, i) => {
                        const role = CONTRIBUTION[o.id]?.[i] ?? "";
                        return (
                          <td key={c} className={`${tdClass} text-center`}>
                            {role === "Lead" && <span className="inline-flex rounded-md bg-brand px-1.5 text-xs text-on-brand">Lead</span>}
                            {role === "Support" && <span className="inline-flex rounded-md border border-line px-1.5 text-xs text-ink">Support</span>}
                            {role === "" && <span className="text-muted"><span aria-hidden="true">·</span><span className="sr-only">Not used</span></span>}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </ScrollArea>
          </Panel>
          <p className="mt-6 text-sm text-muted">Sample plan. Copy marked [CULTURAL REVIEW] needs cultural authority approval before use.</p>
        </>
      )}
    </>
  );
}
