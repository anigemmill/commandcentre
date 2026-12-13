"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { BRAND_COOKIE, parseBrand } from "@/lib/demo/brand";
import { env } from "@/server/env";

/** Switches the brand the demo shows. Only a known brand id or "all" is stored. */
export async function setBrand(form: FormData) {
  const brand = parseBrand(form.get("brand"));
  (await cookies()).set(BRAND_COOKIE, brand, {
    httpOnly: true,
    secure: env().NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  revalidatePath("/", "layout");
}
