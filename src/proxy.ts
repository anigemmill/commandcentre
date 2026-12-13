import { NextResponse, type NextRequest } from "next/server";
import { gateMode, hasValidPreviewCookie, PREVIEW_COOKIE } from "@/lib/preview/gate";
import { env } from "@/server/env";

/*
  Team preview gate: every page and API route needs the preview cookie, set by entering the shared
  passcode on /unlock. Open in local development when no passcode is set; locked in production
  until PREVIEW_PASSCODE is configured.
*/
export async function proxy(request: NextRequest) {
  const { PREVIEW_PASSCODE: passcode, NODE_ENV } = env();
  const mode = gateMode(passcode, NODE_ENV);
  if (mode === "open") return NextResponse.next();
  if (mode === "passcode" && (await hasValidPreviewCookie(request.cookies.get(PREVIEW_COOKIE)?.value, passcode))) return NextResponse.next();

  if (request.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Enter the preview passcode first." }, { status: 401 });
  }
  const url = request.nextUrl.clone();
  url.pathname = "/unlock";
  url.search = "";
  const next = request.nextUrl.pathname + request.nextUrl.search;
  if (next !== "/") url.searchParams.set("next", next);
  return NextResponse.redirect(url);
}

export const config = {
  // Everything except the unlock page, the health check and static files.
  matcher: ["/((?!unlock|api/health|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2?)$).*)"],
};
