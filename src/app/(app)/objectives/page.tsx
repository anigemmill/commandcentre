import { ObjectiveList } from "@/components/demo-lists";
import { PageHeader } from "@/components/ui";
import { demoData } from "@/lib/demo/data";

export const metadata = { title: "Objectives · Online" };

export default function Objectives() {
  return (
    <>
      <PageHeader eyebrow="Across all workspaces" title="Objectives" description="What each workspace is working towards. Progress is the share of linked tasks that are done." />
      <ObjectiveList objectives={demoData().objectives} showWorkspace empty="No objectives yet." />
    </>
  );
}
