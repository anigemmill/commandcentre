/*
  Team preview passcode gate. The cookie holds an HMAC of a fixed label keyed by the passcode, so it
  proves the passcode was entered without storing it, and changing the passcode signs everyone out.
  Uses Web Crypto so it runs in the proxy as well as in server code.
  Fails closed: in production without PREVIEW_PASSCODE the preview stays locked.
*/
export const PREVIEW_COOKIE = "cc_preview";
export const PREVIEW_COOKIE_MAX_AGE = 60 * 60 * 24 * 14; // 14 days
const LABEL = "command-centre-preview-v1";

export type GateMode = "open" | "passcode" | "locked";

export function gateMode(passcode: string | undefined, nodeEnv: string | undefined): GateMode {
  if (passcode && passcode.length >= 8) return "passcode";
  return nodeEnv === "production" ? "locked" : "open";
}

export async function previewToken(passcode: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(passcode), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(LABEL)));
  let bin = "";
  for (const b of sig) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Constant-time string comparison (length is not secret: tokens are fixed length). */
export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function hasValidPreviewCookie(cookie: string | undefined, passcode: string | undefined): Promise<boolean> {
  if (!cookie || !passcode) return false;
  return safeEqual(cookie, await previewToken(passcode));
}
