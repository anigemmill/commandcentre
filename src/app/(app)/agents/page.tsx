import Link from "next/link";
import { InfoNote, PageHeader, Panel, buttonClass } from "@/components/ui";
import { AGENTS, CYCLE, type Agent } from "@/lib/demo/agents";

export const metadata = { title: "Agents · Te Puia Group" };

/*
  The seven agents, in the earlier prototype's card layout. DEMO: no agent runs. The status says so,
  and there is no "run" button, because nothing would happen.
*/
export default function AgentsPage() {
  return (
    <>
      <PageHeader
        title="Agents"
        description="Seven AI agents that will work for every brand overnight, and what each one will hand the team each morning."
      />
      <InfoNote>
        Not running yet. This page shows how the agents are planned. No data is connected and nothing here
        calls an AI. The suggested owners are test people until the real approvers are confirmed.
      </InfoNote>

      <ul aria-label="The seven agents" className="mt-6 grid gap-4 lg:grid-cols-2">
        {AGENTS.map((a) => <li key={a.id}><AgentCard agent={a} /></li>)}
      </ul>

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <Panel title="The daily cycle (New Zealand time)">
          <ol className="flex flex-col gap-2">
            {CYCLE.map((c) => (
              <li key={c.time} className="flex gap-4 rounded-lg border border-line bg-surface px-4 py-3">
                <span className="w-16 shrink-0 font-mono text-sm text-muted">{c.time}</span>
                <span className="text-ink">{c.what}</span>
              </li>
            ))}
          </ol>
        </Panel>
        <Panel title="Rules every agent follows">
          <ul className="flex flex-col gap-2">
            {[
              "Agents recommend. People decide: no agent reassigns work, changes a deadline or spends money on its own.",
              "Cultural authority is its own approval. Management approval never replaces it.",
              "Revenue an ad platform claims is never shown as verified revenue.",
              "Every finding carries its source, date and a label: Measured, Platform-reported, Estimate or AI interpretation.",
              "Findable does the search analysis and Reel Deal makes the video. The agents use their results; they don't redo that work.",
            ].map((r) => (
              <li key={r} className="rounded-lg border border-line bg-surface px-4 py-3 text-ink">{r}</li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  );
}

function AgentCard({ agent: a }: { agent: Agent }) {
  const headingId = `agent-${a.id}`;
  return (
    <article aria-labelledby={headingId} className="flex h-full flex-col rounded-xl border border-line bg-surface p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-xs text-muted">Agent {a.number}</p>
          <h2 id={headingId} className="mt-0.5 font-display text-xl text-ink">{a.name}</h2>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line px-2.5 py-0.5 text-xs text-muted">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-[currentColor]" />
          Not running
        </span>
      </div>
      <p className="mt-2 text-ink">{a.purpose}</p>
      <dl className="mt-4 grid gap-3 border-y border-line py-3 text-sm sm:grid-cols-3">
        <div><dt className="text-muted">Runs</dt><dd className="mt-0.5 text-ink">{a.runs}</dd></div>
        <div><dt className="text-muted">Produces</dt><dd className="mt-0.5 text-ink">{a.produces}</dd></div>
        <div><dt className="text-muted">Owner (suggested)</dt><dd className="mt-0.5 text-ink">{a.owner}</dd></div>
      </dl>
      <p className="mt-3 text-sm text-ink"><span className="font-medium">Verification: </span>{a.verification}</p>
      <div className="mt-auto pt-4">
        <Link href={`/agents/${a.id}`} className={buttonClass("secondary", "sm")}>
          View agent<span className="sr-only">: {a.name}</span>
        </Link>
      </div>
    </article>
  );
}
