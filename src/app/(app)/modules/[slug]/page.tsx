import { notFound } from "next/navigation";
import { MODULES } from "@/lib/preview/modules";

export default async function ModulePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const m = MODULES.find((x) => x.slug === slug && !x.built);
  if (!m) notFound();
  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-display text-3xl font-semibold tracking-tight">{m.name}</h1>
      <div className="rounded-xl border border-dashed border-[var(--color-border-control)] p-6">
        <h2 className="font-display text-lg font-semibold">Not built yet</h2>
        <p className="mt-2 max-w-prose text-[var(--color-text-muted)]">{m.about}</p>
        <p className="mt-2 text-[var(--color-text-muted)]">It comes in a later milestone. This preview shows Home and the Strategy Assistant.</p>
      </div>
    </div>
  );
}
