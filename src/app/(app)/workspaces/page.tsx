import Link from "next/link";
import { PageHeader } from "@/components/ui";
import { demoData, org } from "@/lib/demo/data";

export const metadata = { title: "Workspaces · Online" };

export default function Workspaces() {
  return (
    <>
      <PageHeader eyebrow={org.name} title="Workspaces" description="Each workspace is one business or business unit, with its own tasks and objectives." />
      <ul className="border-t border-line">
        {demoData().spaces.map((w) => (
          <li key={w.id} className="border-b border-line">
            <Link href={`/w/${w.id}`} className="group flex items-baseline justify-between gap-4 py-5">
              <span className="font-display text-xl group-hover:underline">{w.name}</span>
              <span className="text-sm text-muted">{w.open_tasks} open task{w.open_tasks === 1 ? "" : "s"}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
