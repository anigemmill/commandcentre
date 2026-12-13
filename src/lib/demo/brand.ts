import { cookies } from "next/headers";
import { isBrandId, type BrandView } from "@/lib/demo/data";

/* Which brand the demo is showing, remembered per browser. "all" shows every brand together. */
export const BRAND_COOKIE = "cc_brand";

export function parseBrand(value: unknown): BrandView {
  return isBrandId(value) ? value : "all";
}

export async function currentBrand(): Promise<BrandView> {
  return parseBrand((await cookies()).get(BRAND_COOKIE)?.value);
}
