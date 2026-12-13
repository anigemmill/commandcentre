import { ObjectiveList } from "@/components/demo-lists";
import { PageHeader } from "@/components/ui";
import { currentBrand } from "@/lib/demo/brand";
import { demoData, viewName } from "@/lib/demo/data";

export const metadata = { title: "Objectives · Online" };

export default async function Objectives() {
  const brand = await currentBrand();
  return (
    <>
      <PageHeader eyebrow={`${viewName(brand)} · all workspaces`} title="Objectives" description="What each workspace is working towards. Progress is the share of linked tasks that are done." />
      <ObjectiveList objectives={demoData(undefined, brand).objectives} showWorkspace showBrand={brand === "all"} empty="No objectives yet." />
    </>
  );
}
