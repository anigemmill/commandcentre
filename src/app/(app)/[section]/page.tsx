import { notFound } from "next/navigation";
import { ButtonLink, PageHeader } from "@/components/ui";
import { soonPage } from "@/lib/demo/nav";

/*
  Pages in the navigation that aren't built yet (owner's choice, 13 Dec 2026: show them, marked "coming
  soon"). Each says plainly what it will hold; nothing on it pretends to work.
*/
export async function generateMetadata({ params }: { params: Promise<{ section: string }> }) {
  const item = soonPage((await params).section);
  return { title: item ? `${item.label} · Te Puia Group` : "Not found" };
}

export default async function SoonPage({ params }: { params: Promise<{ section: string }> }) {
  const item = soonPage((await params).section);
  if (!item?.soon) notFound();
  return (
    <>
      <PageHeader title={item.soon.title} description="Coming soon in this demo." />
      <section aria-labelledby="holds" className="max-w-2xl rounded-xl bg-surface-muted p-6">
        <h2 id="holds" className="font-medium text-ink">What this page will hold</h2>
        <ul className="mt-3 flex list-disc flex-col gap-2 pl-5 text-ink">
          {item.soon.holds.map((h) => <li key={h}>{h}</li>)}
        </ul>
        <p className="mt-4 text-sm text-muted">Not built yet. It will be added to the demo in a later step, with sample data clearly labelled.</p>
        {item.soon.meanwhile && (
          <div className="mt-5">
            <ButtonLink variant="primary" size="sm" href={item.soon.meanwhile.href}>{item.soon.meanwhile.label}</ButtonLink>
          </div>
        )}
      </section>
    </>
  );
}
