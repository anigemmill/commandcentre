import Link from "next/link";
import { PageHeader } from "@/components/ui";
import { currentBrand } from "@/lib/demo/brand";
import { demoData, org, viewName } from "@/lib/demo/data";

export const metadata = { title: "Workspaces · Online" };

export default async function Workspaces() {
  const brand = await currentBrand();
  return (
    <>
      <PageHeader eyebrow={`${org.name} · ${viewName(brand)}`} title="Workspaces" description="Workspaces group the work. They are shared by every brand, and the counts follow the brand you're viewing." />
      <ul className="border-t border-line">
        {demoData(undefined, brand).spaces.map((w) => (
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
