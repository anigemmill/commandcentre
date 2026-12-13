import { z } from "zod";

/* What the browser may send to the Strategy Assistant. Everything else is rejected. */
export const MAX_MESSAGES = 20;
export const MAX_MESSAGE_CHARS = 4000;
export const MAX_TOTAL_CHARS = 24000;

/*
  Findable PDF reports attached in the browser. They are not stored anywhere: the browser keeps them for
  the tab and sends them with each question. Vercel caps a request at about 4.5 MB, so one request can
  carry at most MAX_REPORT_BYTES_TOTAL of PDF (base64 adds a third).
*/
export const MAX_REPORTS = 3;
export const MAX_REPORT_BYTES = 3 * 1024 * 1024;
export const MAX_REPORT_BYTES_TOTAL = 3 * 1024 * 1024;
const base64Bytes = (b64: string) => Math.floor((b64.length * 3) / 4) - (b64.endsWith("==") ? 2 : b64.endsWith("=") ? 1 : 0);

const Message = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1).max(MAX_MESSAGE_CHARS),
});

const Report = z.object({
  name: z
    .string()
    .trim()
    .min(1)
    .max(200)
    .transform((n) => n.replace(/[\u0000-\u001f]/g, "")),
  data: z
    .string()
    .regex(/^[A-Za-z0-9+/]+={0,2}$/, { error: "A report isn't a valid file." })
    // Every PDF starts with "%PDF-", which is "JVBERi0" in base64.
    .refine((d) => d.startsWith("JVBERi0"), { error: "Only PDF reports can be attached." })
    .refine((d) => base64Bytes(d) <= MAX_REPORT_BYTES, { error: "Each report must be 3 MB or smaller." }),
});

export const AssistantRequest = z
  .object({
    messages: z.array(Message).min(1).max(MAX_MESSAGES),
    reports: z.array(Report).max(MAX_REPORTS, { error: `Attach at most ${MAX_REPORTS} reports.` }).default([]),
  })
  .refine((r) => r.messages.length > 0 && r.messages[0].role === "user" && r.messages.at(-1)?.role === "user", {
    error: "The conversation must start and end with a message from you.",
  })
  .refine((r) => r.messages.every((m, i) => i === 0 || m.role !== r.messages[i - 1].role), { error: "Messages must alternate between you and the assistant." })
  .refine((r) => r.messages.reduce((n, m) => n + m.content.length, 0) <= MAX_TOTAL_CHARS, { error: "This conversation is too long. Start a new one." })
  .refine((r) => r.reports.reduce((n, d) => n + base64Bytes(d.data), 0) <= MAX_REPORT_BYTES_TOTAL, { error: "The attached reports are too large together (3 MB in total)." });

export type AssistantMessage = z.infer<typeof Message>;
export type AttachedReport = z.infer<typeof Report>;

/**
 * A small per-visitor limit for the preview (in memory, per server instance). It stops one person
 * running up AI costs; it is not a billing control. Production uses the usage ledger (spec 10).
 */
export function createRateLimiter(limit: number, windowMs: number) {
  const hits = new Map<string, number[]>();
  return (key: string, now = Date.now()): { ok: boolean; retryAfterSec: number } => {
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    if (recent.length >= limit) {
      hits.set(key, recent);
      return { ok: false, retryAfterSec: Math.ceil((windowMs - (now - recent[0])) / 1000) };
    }
    recent.push(now);
    hits.set(key, recent);
    if (hits.size > 5000) for (const k of hits.keys()) { hits.delete(k); if (hits.size <= 4000) break; }
    return { ok: true, retryAfterSec: 0 };
  };
}
