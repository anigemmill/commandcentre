import Anthropic from "@anthropic-ai/sdk";
import { cookies, headers } from "next/headers";
import { systemPrompt } from "@/lib/assistant/prompt";
import { BRAND_COOKIE, parseBrand } from "@/lib/demo/brand";
import { AssistantRequest, createRateLimiter, type AssistantMessage, type AttachedReport } from "@/lib/assistant/request";
import { gateMode, hasValidPreviewCookie, PREVIEW_COOKIE } from "@/lib/preview/gate";
import { env } from "@/server/env";

/*
  Strategy Assistant (team preview). Streams Claude's reply as plain text.
  - Behind the preview passcode (checked here as well as in the proxy).
  - Small per-visitor limit so the preview can't run up costs.
  - Server-side fallback: if Claude declines a request, Anthropic's recommended fallback model answers.
*/
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MODEL = "claude-opus-5-5";
const MAX_OUTPUT_TOKENS = 4096; // a chat reply; also caps the cost of one message
const limit = createRateLimiter(30, 10 * 60 * 1000); // 30 messages per visitor per 10 minutes

/**
 * Attached Findable reports go in front of the first question as PDF documents, so Claude reads the
 * text and the charts. They are re-sent with every question (nothing is stored), and the prompt cache
 * keeps the repeat cost low within a conversation.
 */
function withReports(messages: AssistantMessage[], reports: AttachedReport[]): Anthropic.Beta.BetaMessageParam[] {
  if (reports.length === 0) return messages;
  const [first, ...rest] = messages;
  const docs: Anthropic.Beta.BetaRequestDocumentBlock[] = reports.map((r) => ({
    type: "document",
    source: { type: "base64", media_type: "application/pdf", data: r.data },
    title: `Findable report: ${r.name}`,
  }));
  return [{ role: "user", content: [...docs, { type: "text", text: first.content }] }, ...rest];
}

const json = (status: number, error: string, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify({ error }), { status, headers: { "content-type": "application/json", ...extra } });

export async function POST(request: Request) {
  const e = env();
  const mode = gateMode(e.PREVIEW_PASSCODE, e.NODE_ENV);
  const cookie = (await cookies()).get(PREVIEW_COOKIE)?.value;
  if (mode === "locked" || (mode === "passcode" && !(await hasValidPreviewCookie(cookie, e.PREVIEW_PASSCODE)))) {
    return json(401, "Enter the preview passcode first.");
  }
  if (!e.ANTHROPIC_API_KEY) return json(503, "not_connected");

  const forwarded = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const allowed = limit(`${cookie ?? "open"}:${forwarded}`);
  if (!allowed.ok) return json(429, `You've sent a lot of messages. Try again in ${Math.ceil(allowed.retryAfterSec / 60)} minute(s).`, { "retry-after": String(allowed.retryAfterSec) });

  const parsed = AssistantRequest.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json(400, parsed.error.issues[0]?.message ?? "That message couldn't be sent.");

  const client = new Anthropic({ apiKey: e.ANTHROPIC_API_KEY });
  const stream = client.beta.messages.stream({
    model: MODEL,
    max_tokens: MAX_OUTPUT_TOKENS,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "low" }, // conversational replies: quick and concise
    cache_control: { type: "ephemeral" }, // the system prompt is identical for every request
    system: systemPrompt(undefined, parseBrand((await cookies()).get(BRAND_COOKIE)?.value)),
    messages: withReports(parsed.data.messages, parsed.data.reports),
  });

  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") controller.enqueue(encoder.encode(event.delta.text));
        }
        const final = await stream.finalMessage();
        if (final.stop_reason === "refusal") controller.enqueue(encoder.encode("\n\n⚠ The assistant can't help with that request. Try asking it another way."));
        if (final.stop_reason === "max_tokens") controller.enqueue(encoder.encode("\n\n⚠ The reply was cut short. Ask the assistant to continue."));
      } catch (err) {
        const status = err instanceof Anthropic.APIError ? err.status : undefined;
        console.warn("[assistant] request failed", { status });
        controller.enqueue(encoder.encode(status === 429 ? "\n\n⚠ The assistant is busy. Try again in a minute." : "\n\n⚠ The assistant couldn't reply just now. Try again."));
      } finally {
        controller.close();
      }
    },
    cancel() {
      stream.abort();
    },
  });
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
}
