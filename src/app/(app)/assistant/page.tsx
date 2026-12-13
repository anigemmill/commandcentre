import type { Metadata } from "next";
import { AssistantChat } from "@/components/assistant/chat";
import { contentCalendar } from "@/lib/preview/sample";
import { env } from "@/server/env";

export const metadata: Metadata = { title: "Strategy Assistant · Command Centre" };

const SUGGESTIONS = [
  "What should we post next week, and why?",
  "Plan content for the winter midweek offer",
  "Give me three Reel ideas for rainy days",
  "Which upcoming item matters most for our AI visibility goal?",
];

export default async function AssistantPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const about = (await searchParams).about;
  const item = contentCalendar.find((c) => c.title === about);
  const initialDraft = item ? `Let's talk about "${item.title}" (${item.channel}, ${item.date}). How could we make it stronger?` : "";
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight">Strategy Assistant</h1>
        <p className="mt-1 max-w-prose text-[var(--color-text-muted)]">Talk through upcoming content and campaigns. It knows the business profile, objectives, calendar and recent findings.</p>
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <AssistantChat connected={Boolean(env().ANTHROPIC_API_KEY)} suggestions={SUGGESTIONS} initialDraft={initialDraft} />
        <aside aria-labelledby="upcoming" className="panel h-fit">
          <h2 id="upcoming" className="font-display text-base font-semibold">
            Upcoming content
          </h2>
          <ul className="mt-2 flex flex-col divide-y divide-[var(--color-border)] text-sm">
            {contentCalendar.map((c) => (
              <li key={c.title} className="py-2">
                <span className="num block text-xs text-[var(--color-text-muted)]">
                  {c.date} · {c.channel}
                </span>
                {c.title}
                <span className="block text-xs text-[var(--color-text-muted)]">{c.status}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-[var(--color-text-muted)]">Sample calendar.</p>
        </aside>
      </div>
    </div>
  );
}
