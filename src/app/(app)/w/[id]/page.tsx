import { notFound } from "next/navigation";
import { ObjectiveList, TaskTable } from "@/components/demo-lists";
import { PageHeader, Section } from "@/components/ui";
import { currentBrand } from "@/lib/demo/brand";
import { demoData, viewName, workspaces } from "@/lib/demo/data";

export default async function WorkspacePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const w = workspaces.find((x) => x.id === id);
  if (!w) notFound();
  const brand = await currentBrand();
  const d = demoData(undefined, brand);
  const list = d.tasks.filter((t) => t.workspace_id === id);
  const goals = d.objectives.filter((o) => o.workspace_id === id);
  const open = list.filter((t) => t.status !== "done");
  const done = list.filter((t) => t.status === "done");
  return (
    <>
      <PageHeader eyebrow={`Workspace · ${viewName(brand)}`} title={w.name} description={`${open.length} open task${open.length === 1 ? "" : "s"} · ${goals.length} objective${goals.length === 1 ? "" : "s"} in play`} />
      <div className="flex flex-col gap-14">
        <Section label="Tasks">
          <TaskTable tasks={open} today={d.today} showBrand={brand === "all"} empty="No open tasks in this workspace for this brand." />
          {done.length > 0 && (
            <details className="mt-6">
              <summary className="cursor-pointer text-sm text-muted hover:text-ink">Completed ({done.length})</summary>
              <TaskTable tasks={done} today={d.today} showBrand={brand === "all"} empty="" />
            </details>
          )}
        </Section>
        <Section label="Objectives">
          <ObjectiveList objectives={goals} showBrand={brand === "all"} empty="No objectives here for this brand yet." />
        </Section>
      </div>
    </>
  );
}
