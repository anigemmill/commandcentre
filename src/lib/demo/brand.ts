import { cookies } from "next/headers";
import { demoData, isBrandId, parseAddedTasks, type BrandView } from "@/lib/demo/data";

/* Which brand the demo is showing, remembered per browser. "all" shows every brand together. */
export const BRAND_COOKIE = "cc_brand";

export function parseBrand(value: unknown): BrandView {
  return isBrandId(value) ? value : "all";
}

export async function currentBrand(): Promise<BrandView> {
  return parseBrand((await cookies()).get(BRAND_COOKIE)?.value);
}

/* Tasks added with "Create", kept in this browser only (see data.ts). */
export const TASKS_COOKIE = "cc_tasks";

export async function currentAddedTasks() {
  return parseAddedTasks((await cookies()).get(TASKS_COOKIE)?.value);
}

/** The demo's data for the brand being shown, including tasks added in this browser. */
export async function demoView(brand: BrandView) {
  return demoData(undefined, brand, await currentAddedTasks());
}
