import { NextResponse } from "next/server";
import { z } from "zod";
import { currentPrincipal } from "@/server/auth/session";
import { orgLogo } from "@/server/data";
import { storage } from "@/server/storage";

/*
  The organisation's logo, for signed-in members only (RLS decides). Only ever serves the re-encoded
  WebP the server produced, with headers that stop browsers treating it as anything else.
*/
const headers = {
  "content-type": "image/webp",
  "x-content-type-options": "nosniff",
  "content-security-policy": "default-src 'none'; sandbox",
  "cross-origin-resource-policy": "same-origin",
};

export async function GET(request: Request, { params }: { params: Promise<{ orgId: string }> }) {
  const p = await currentPrincipal();
  if (!p) return new NextResponse(null, { status: 401 });
  const { orgId } = await params;
  if (!z.uuid().safeParse(orgId).success) return new NextResponse(null, { status: 404 });
  const logo = await orgLogo(p.userId, orgId);
  const bytes = logo ? await storage()?.get(logo.storageKey) : null;
  if (!logo || !bytes) return new NextResponse(null, { status: 404 });
  // The URL carries the file's hash (?v=…), so a versioned request can be cached for good.
  const versioned = new URL(request.url).searchParams.get("v") === logo.sha256.slice(0, 16);
  return new NextResponse(new Uint8Array(bytes), {
    headers: { ...headers, "cache-control": versioned ? "private, max-age=31536000, immutable" : "private, no-cache", etag: `"${logo.sha256}"` },
  });
}
