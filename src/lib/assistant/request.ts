import { z } from "zod";

/* What the browser may send to the Strategy Assistant. Everything else is rejected. */
export const MAX_MESSAGES = 20;
export const MAX_MESSAGE_CHARS = 4000;
export const MAX_TOTAL_CHARS = 24000;

const Message = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1).max(MAX_MESSAGE_CHARS),
});

export const AssistantRequest = z
  .object({ messages: z.array(Message).min(1).max(MAX_MESSAGES) })
  .refine((r) => r.messages.length > 0 && r.messages[0].role === "user" && r.messages.at(-1)?.role === "user", { error: "The conversation must start and end with a message from you." })
  .refine((r) => r.messages.every((m, i) => i === 0 || m.role !== r.messages[i - 1].role), { error: "Messages must alternate between you and the assistant." })
  .refine((r) => r.messages.reduce((n, m) => n + m.content.length, 0) <= MAX_TOTAL_CHARS, { error: "This conversation is too long. Start a new one." });

export type AssistantMessage = z.infer<typeof Message>;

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
