import Link from "next/link";
import { DueLabel, PageHeader, PriorityLabel, TaskStatusIndicator, cx } from "@/components/ui";
import { currentBrand } from "@/lib/demo/brand";
import { demoData, viewName } from "@/lib/demo/data";

export const metadata = { title: "Team · Online" };

/* Who is working on what across sales and marketing: each person's open work, soonest first. */
export default async function TeamPage() {
  const brand = await currentBrand();
  const d = demoData(undefined, brand);
  const figures = (p: (typeof d.people)[number]) => [
    { label: "Open", value: p.open.length },
    { label: "Due this week", value: p.due_week },
    { label: "Overdue", value: p.overdue, alert: p.overdue > 0 },
    { label: "Blocked", value: p.blocked, alert: p.blocked > 0 },
  ];
  return (
    <>
      <PageHeader
        eyebrow={`Sales and marketing · ${viewName(brand)}`}
        title={<>Who&apos;s on <em className="moment">what.</em></>}
        description={brand === "all" ? "Everyone's open tasks across every brand, with what's due this week and anything overdue or blocked." : `Everyone's open tasks for ${viewName(brand)}, with what's due this week and anything overdue or blocked.`}
      />

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <caption className="sr-only">Open tasks by person</caption>
          <thead>
            <tr>
              <th scope="col" className="border-b border-line py-3 pr-4 label text-muted">Person</th>
              {["Open", "Due this week", "Overdue", "Blocked"].map((h) => (
                <th key={h} scope="col" className="border-b border-line py-3 pr-4 text-right label text-muted">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {d.people.map((p) => (
              <tr key={p.id}>
                <th scope="row" className="border-b border-line py-3.5 pr-4 text-left font-normal">
                  <a href={`#${p.id}`} className="font-medium text-ink hover:underline">{p.name}</a>
                  <span className="block text-sm text-muted">{p.role}</span>
                </th>
                {figures(p).map((f) => (
                  <td key={f.label} className={cx("border-b border-line py-3.5 pr-4 text-right font-display text-xl tabular-nums", f.alert ? "text-danger" : "text-ink")}>
                    {f.value}
                    {f.alert && <span className="sr-only"> (needs attention)</span>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-16 grid gap-14 md:grid-cols-2">
        {d.people.map((p) => (
          <section key={p.id} id={p.id} aria-labelledby={`${p.id}-name`} className="scroll-mt-8">
            <div className="flex min-h-8 items-end justify-between border-b border-line-strong pb-3">
              <h2 id={`${p.id}-name`} className="label text-ink">
                {p.name} <span className="ml-2 normal-case tracking-normal text-muted">{p.role}</span>
              </h2>
              <span className="text-xs text-muted">{p.done} done</span>
            </div>
            {p.open.length === 0 ? (
              <p className="py-6 text-sm text-muted">No open tasks.</p>
            ) : (
              <ul className="divide-y divide-line">
                {p.open.map((t) => (
                  <li key={t.id} className="flex items-start gap-4 py-3.5">
                    <span className="pt-1"><TaskStatusIndicator status={t.status} hideLabel /></span>
                    <div className="min-w-0 flex-1">
                      <Link href={`/w/${t.workspace_id}`} className="text-ink hover:underline">{t.title}</Link>
                      <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
                        {brand === "all" && <span>{t.brand_name}</span>}
                        <span>{t.workspace_name}</span>
                        <PriorityLabel priority={t.priority} />
                        {t.status === "blocked" && <span className="text-danger">Blocked</span>}
                      </p>
                    </div>
                    <DueLabel date={t.due_date} today={d.today} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
      <p className="mt-16 text-xs text-muted">Team demo: apart from Ani, these are test people. Nothing you do is saved.</p>
    </>
  );
}
