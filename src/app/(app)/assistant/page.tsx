import Link from "next/link";
import { AssistantChat } from "@/components/assistant/chat";
import { DueLabel, PageHeader, Section } from "@/components/ui";
import { currentBrand } from "@/lib/demo/brand";
import { demoData, viewName } from "@/lib/demo/data";
import { env } from "@/server/env";

export const metadata = { title: "Assistant · Online" };

const SUGGESTIONS = [
  "What content should we plan to grow summer tour bookings?",
  "Draft a brief for the summer video with Reel Deal",
  "Summarise the Findable report and suggest content actions",
  "What should I focus on this week, and why?",
];

export default async function AssistantPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const about = (await searchParams).about;
  const brand = await currentBrand();
  const d = demoData(undefined, brand);
  const item = d.tasks.find((t) => t.id === about);
  const initialDraft = item ? `Let's talk about "${item.title}". What would make it work harder for our objectives?` : "";
  const upcoming = d.tasks.filter((t) => t.status !== "done" && t.due_date).sort((a, b) => a.due_date!.localeCompare(b.due_date!)).slice(0, 7);
  return (
    <>
      <PageHeader
        eyebrow={`Strategy Assistant · ${viewName(brand)}`}
        title={<>Talk it <em className="moment">through.</em></>}
        description="Plan upcoming content and campaigns with an assistant that knows your objectives, tasks and workspaces."
      />
      <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-8">
          <AssistantChat key={item?.id ?? "new"} connected={Boolean(env().ANTHROPIC_API_KEY)} suggestions={SUGGESTIONS} initialDraft={initialDraft} />
        </div>
        <div className="lg:col-span-4">
          <Section label="Coming up">
            <ul>
              {upcoming.map((t) => (
                <li key={t.id} className="border-b border-line py-3.5 last:border-0">
                  <Link href={`/assistant?about=${t.id}`} className="group block">
                    <DueLabel date={t.due_date} today={d.today} />
                    <p className="mt-0.5 text-base text-ink group-hover:underline">{t.title}</p>
                    <p className="text-sm text-muted">{brand === "all" ? `${t.brand_name} · ${t.workspace_name}` : t.workspace_name}</p>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="pt-3 text-xs text-muted">Choose an item to discuss it. Test data.</p>
          </Section>
        </div>
      </div>
    </>
  );
}
