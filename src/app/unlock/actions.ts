"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { gateMode, PREVIEW_COOKIE, PREVIEW_COOKIE_MAX_AGE, previewToken, safeEqual } from "@/lib/preview/gate";
import { env } from "@/server/env";

export type UnlockState = { error?: string };

/** Only same-site paths after unlocking (no open redirect). */
function safeNext(next: string): string {
  return next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") && !/[\u0000-\u001f]/.test(next) ? next : "/";
}

export async function unlock(_: UnlockState, form: FormData): Promise<UnlockState> {
  const e = env();
  if (gateMode(e.PREVIEW_PASSCODE, e.NODE_ENV) !== "passcode" || !e.PREVIEW_PASSCODE) return { error: "This preview isn't open yet." };
  const given = String(form.get("passcode") ?? "");
  // Compare HMACs of both values: constant time and independent of the passcode's length.
  const ok = given.length > 0 && safeEqual(await previewToken(given), await previewToken(e.PREVIEW_PASSCODE));
  if (!ok) {
    await new Promise((r) => setTimeout(r, 600)); // slows guessing
    return { error: "That passcode isn't right. Check with whoever shared the link." };
  }
  (await cookies()).set(PREVIEW_COOKIE, await previewToken(e.PREVIEW_PASSCODE), {
    httpOnly: true,
    secure: e.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: PREVIEW_COOKIE_MAX_AGE,
  });
  redirect(safeNext(String(form.get("next") ?? "/")));
}
