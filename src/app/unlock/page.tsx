import type { Metadata } from "next";
import { gateMode } from "@/lib/preview/gate";
import { env } from "@/server/env";
import { UnlockForm } from "./unlock-form";

export const metadata: Metadata = { title: "Team preview · Command Centre" };

export default async function UnlockPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const e = env();
  const mode = gateMode(e.PREVIEW_PASSCODE, e.NODE_ENV);
  const next = (await searchParams).next ?? "/";
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-6 px-4 py-12">
      <div className="flex items-center gap-3">
        <span className="grid size-9 place-items-center rounded-lg bg-[var(--brand-forest)] font-display text-sm font-bold text-[var(--brand-ivory)]">CC</span>
        <span className="font-display text-lg font-semibold">Command Centre</span>
      </div>
      <h1 className="font-display text-3xl font-semibold tracking-tight">Team preview</h1>
      {mode === "locked" ? (
        <p className="rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] p-4">
          This preview is locked until a passcode is set. An administrator adds <code className="font-mono">PREVIEW_PASSCODE</code> in the hosting settings.
        </p>
      ) : (
        <div className="flex flex-col gap-4 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
          <p className="text-[var(--color-text-muted)]">Enter the passcode you were given to see the Command Centre preview. It uses sample data.</p>
          <UnlockForm next={next} />
        </div>
      )}
    </main>
  );
}
