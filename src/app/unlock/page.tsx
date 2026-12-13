import type { Metadata } from "next";
import { OiMark } from "@/components/oi-mark";
import { gateMode } from "@/lib/preview/gate";
import { env } from "@/server/env";
import { UnlockForm } from "./unlock-form";

export const metadata: Metadata = { title: "Team demo · Online" };

export default async function UnlockPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const e = env();
  const mode = gateMode(e.PREVIEW_PASSCODE, e.NODE_ENV);
  const next = (await searchParams).next ?? "/";
  return (
    <main className="org-theme flex min-h-screen bg-bg text-ink">
      <div className="mx-auto flex w-full max-w-md flex-col justify-center gap-8 px-4 py-12">
        <div className="flex items-center gap-3">
          <OiMark title={null} idPrefix="unlock-oi" className="h-7 w-auto text-mark" />
          <div className="leading-none">
            <p className="label text-[10px] text-muted">Outside In</p>
            <p className="mt-0.5 font-display text-xl font-medium tracking-[-0.03em]">Online</p>
          </div>
        </div>
        <div>
          <p className="label text-muted">[ Team demo ]</p>
          <h1 className="mt-3 font-display text-[2.75rem] font-medium leading-[1.02] tracking-[-0.04em]">
            Welcome <em className="moment">in.</em>
          </h1>
        </div>
        {mode === "locked" ? (
          <p className="border border-line-strong bg-surface p-5">
            This demo is locked until a passcode is set. An administrator adds <code>PREVIEW_PASSCODE</code> in the hosting settings.
          </p>
        ) : (
          <div className="flex flex-col gap-4 bg-surface-muted p-6">
            <p className="text-muted">Enter the passcode you were given. The demo uses a test business; nothing you do is saved.</p>
            <UnlockForm next={next} />
          </div>
        )}
      </div>
    </main>
  );
}
