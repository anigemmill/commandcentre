"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { formatBytes, useReports } from "@/components/findable-reports";
import { buttonClass, controlClass } from "@/components/ui";
import { toBlocks, type Span } from "@/lib/assistant/format";
import { MAX_MESSAGE_CHARS, MAX_MESSAGES } from "@/lib/assistant/request";

type Message = { role: "user" | "assistant"; content: string };

function Spans({ spans }: { spans: Span[] }) {
  return (
    <>
      {spans.map((s, i) => (s.bold ? <strong key={i}>{s.text}</strong> : <span key={i}>{s.text}</span>))}
    </>
  );
}

/** Renders a reply as text through React (never as HTML). */
function Reply({ text }: { text: string }) {
  return (
    <div className="flex flex-col gap-2">
      {toBlocks(text).map((b, i) =>
        b.kind === "p" ? (
          <p key={i}>
            <Spans spans={b.spans} />
          </p>
        ) : b.kind === "h" ? (
          <p key={i} className="font-semibold">
            <Spans spans={b.spans} />
          </p>
        ) : b.kind === "ul" ? (
          <ul key={i} className="list-disc pl-5">
            {b.items.map((it, j) => (
              <li key={j}>
                <Spans spans={it} />
              </li>
            ))}
          </ul>
        ) : (
          <ol key={i} className="list-decimal pl-5">
            {b.items.map((it, j) => (
              <li key={j}>
                <Spans spans={it} />
              </li>
            ))}
          </ol>
        ),
      )}
    </div>
  );
}

export function AssistantChat({ connected, suggestions, initialDraft }: { connected: boolean; suggestions: string[]; initialDraft: string }) {
  const { reports } = useReports();
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState(initialDraft);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Block body on purpose: scrollIntoView returns a promise in current browsers, and an effect
    // must return nothing or a cleanup function.
    end.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || busy) return;
    if (messages.length + 1 > MAX_MESSAGES) {
      setError("This conversation is long. Start a new one to keep going.");
      return;
    }
    const history: Message[] = [...messages, { role: "user", content }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setDraft("");
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/assistant", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages: history, reports: reports.map(({ name, data }) => ({ name, data })) }) });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        const msg = data.error === "not_connected" ? "The assistant isn't connected yet: an administrator needs to add the Anthropic API key." : data.error ?? "The assistant couldn't reply. Try again.";
        setMessages(history.slice(0, -1));
        setDraft(content);
        setError(msg);
        return;
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let reply = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        reply += decoder.decode(value, { stream: true });
        setMessages([...history, { role: "assistant", content: reply }]);
      }
      if (!reply.trim()) setMessages([...history, { role: "assistant", content: "⚠ The assistant didn't reply. Try again." }]);
    } catch {
      setMessages(history.slice(0, -1));
      setDraft(content);
      setError("The connection dropped. Check your internet and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-[32rem] flex-col gap-6 border-t border-line-strong pt-6">
      {!connected && (
        <p role="status" className="border border-warning px-4 py-3 text-sm text-warning">
          Not connected yet: the assistant needs an Anthropic API key in the hosting settings. You can look around, but messages won&apos;t get a reply.
        </p>
      )}
      <div role="log" aria-live="polite" aria-label="Conversation" className="flex flex-1 flex-col gap-4">
        {messages.length === 0 ? (
          <div className="flex flex-col gap-3">
            <p className="text-muted">Ask about upcoming content, campaigns or what the numbers suggest. Try one of these:</p>
            <div className="flex flex-wrap gap-2">
              {suggestions.map((s) => (
                <button key={s} type="button" className={`${buttonClass("secondary", "sm")} text-left`} onClick={() => send(s)} disabled={busy}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m, i) =>
            m.role === "user" ? (
              <div key={i} className="max-w-[85%] self-end bg-surface-muted px-4 py-3">
                <span className="sr-only">You: </span>
                {m.content}
              </div>
            ) : (
              <div key={i} className="flex max-w-[95%] flex-col gap-1">
                <p className="flex items-center gap-3">
                  <span className="label text-ink">Assistant</span>
                  <span className="label text-accent-ink">AI interpretation</span>
                </p>
                {m.content ? <Reply text={m.content} /> : <p className="text-muted">Thinking…</p>}
              </div>
            ),
          )
        )}
        <div ref={end} />
      </div>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <p className="text-sm text-muted">
        {reports.length > 0 ? (
          <>
            Findable reports attached: <span className="text-ink">{reports.map((r) => `${r.name} (${formatBytes(r.bytes)})`).join(", ")}</span>.{" "}
            <Link href="/discoverability?tab=reports" className="text-accent-ink underline decoration-line underline-offset-4">Manage</Link>
          </>
        ) : (
          <>
            No Findable reports attached. <Link href="/discoverability?tab=reports" className="text-accent-ink underline decoration-line underline-offset-4">Import a report</Link>
          </>
        )}
      </p>
      <form
        className="flex flex-col gap-2 sm:flex-row sm:items-end"
        onSubmit={(e) => {
          e.preventDefault();
          send(draft);
        }}
      >
        <label htmlFor="assistant-input" className="sr-only">
          Message the assistant
        </label>
        <textarea
          id="assistant-input"
          value={draft}
          maxLength={MAX_MESSAGE_CHARS}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send(draft);
            }
          }}
          rows={2}
          placeholder="Ask about upcoming content…"
          className={`${controlClass} mt-0 min-h-[3.25rem] flex-1 resize-y`}
        />
        <div className="flex gap-2">
          <button type="submit" className={buttonClass("primary")} disabled={busy || !draft.trim()}>
            {busy ? "Replying…" : "Send"}
          </button>
          {messages.length > 0 && (
            <button type="button" className={buttonClass("secondary")} disabled={busy} onClick={() => { setMessages([]); setError(null); }}>
              New chat
            </button>
          )}
        </div>
      </form>
      <p className="text-xs text-muted">Replies are AI suggestions based on test data. The assistant can&apos;t schedule, publish or change anything.</p>
    </div>
  );
}
