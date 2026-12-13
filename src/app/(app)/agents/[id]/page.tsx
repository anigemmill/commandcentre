import { notFound } from "next/navigation";
import { InfoNote, PageHeader, Panel, TextLink } from "@/components/ui";
import { AGENTS, agentById } from "@/lib/demo/agents";

/* One agent: what it does, what it reads, what it knows. DEMO: not running, nothing connected. */
export function generateStaticParams() {
  return AGENTS.map((a) => ({ id: a.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const a = agentById((await params).id);
  return { title: a ? `${a.name} · Agents · Te Puia Group` : "Not found" };
}

const SOURCE_STATUS = { not_connected: "Not connected", demo_import: "Manual import in this demo" } as const;

export default async function AgentPage({ params }: { params: Promise<{ id: string }> }) {
  const a = agentById((await params).id);
  if (!a) notFound();
  return (
    <>
      <p className="mb-2 text-sm"><TextLink href="/agents">← All agents</TextLink></p>
      <PageHeader eyebrow={`Agent ${a.number}`} title={a.name} description={a.purpose} />
      <InfoNote>Not running yet. There are no runs, outputs or learning records to show until the agent is built and its data is connected.</InfoNote>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Panel title="What it does">
          <ul className="flex flex-col gap-2">
            {a.responsibilities.map((r) => <li key={r} className="rounded-lg border border-line bg-surface px-4 py-3 text-ink">{r}</li>)}
          </ul>
          <dl className="mt-4 grid gap-3 px-1 text-sm sm:grid-cols-3">
            <div><dt className="text-muted">Runs</dt><dd className="mt-0.5 text-ink">{a.runs}</dd></div>
            <div><dt className="text-muted">Produces</dt><dd className="mt-0.5 text-ink">{a.produces}</dd></div>
            <div><dt className="text-muted">Owner (suggested)</dt><dd className="mt-0.5 text-ink">{a.owner}</dd></div>
          </dl>
        </Panel>

        <Panel title="Data it reads">
          <ul className="flex flex-col gap-2">
            {a.sources.map((s) => (
              <li key={s.name} className="rounded-lg border border-line bg-surface px-4 py-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-ink">{s.name}</span>
                  <span className="text-sm text-muted">{SOURCE_STATUS[s.status]}</span>
                </div>
                <p className="mt-0.5 text-sm text-muted">
                  Evidence: {s.evidence}{s.note ? ` · ${s.note}` : ""}
                </p>
              </li>
            ))}
          </ul>
          {a.id === "discoverability" && (
            <p className="mt-3 px-1 text-sm"><TextLink href="/discoverability?tab=reports">Import a Findable report</TextLink></p>
          )}
        </Panel>

        <Panel title="What it will know">
          <ul className="flex flex-col gap-2">
            {a.knowledge.map((k) => <li key={k} className="rounded-lg border border-line bg-surface px-4 py-3 text-ink">{k}</li>)}
          </ul>
          <p className="mt-3 px-1 text-sm text-muted">
            Each agent has its own knowledge, plus the knowledge shared across the organisation. Results &amp; Learning proposes changes to it.
          </p>
        </Panel>

        <Panel title="Verification">
          <p className="rounded-lg border border-line bg-surface px-4 py-3 text-ink">{a.verification}</p>
          <p className="mt-3 px-1 text-sm text-muted">The agent recommends. People approve, and cultural authority approves anything cultural.</p>
        </Panel>
      </div>
    </>
  );
}
