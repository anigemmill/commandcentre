"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { BRAND_COOKIE, currentAddedTasks, parseBrand, TASKS_COOKIE } from "@/lib/demo/brand";
import { MAX_ADDED_TASKS, validAddedTask } from "@/lib/demo/data";
import { env } from "@/server/env";

const cookieOptions = () => ({
  httpOnly: true,
  secure: env().NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: 60 * 60 * 24 * 30,
});

/** Switches the brand the demo shows. Only a known brand id or "all" is stored. */
export async function setBrand(form: FormData) {
  const brand = parseBrand(form.get("brand"));
  (await cookies()).set(BRAND_COOKIE, brand, cookieOptions());
  revalidatePath("/", "layout");
}

/** Puts the demo back as it started: all brands, no added tasks. */
export async function resetDemo() {
  const jar = await cookies();
  jar.set(BRAND_COOKIE, "all", cookieOptions());
  jar.delete(TASKS_COOKIE);
  revalidatePath("/", "layout");
}

export type AddTaskState = { error?: string };

/**
  Adds a task to the demo, kept in this browser's cookie only (no database). Validated with the same
  rules used when reading it back; the oldest added task drops off past the limit.
*/
export async function addTask(_prev: AddTaskState, form: FormData): Promise<AddTaskState> {
  const task = validAddedTask({
    title: form.get("title"),
    brand: form.get("brand"),
    area: form.get("area"),
    owner: form.get("owner"),
    priority: form.get("priority"),
    due: form.get("due") || null,
    objective: form.get("objective") || null,
  });
  if (!task) return { error: "Give the task a title, and choose a brand, area, owner and priority." };
  const list = [...(await currentAddedTasks()), task].slice(-MAX_ADDED_TASKS);
  (await cookies()).set(TASKS_COOKIE, JSON.stringify(list), cookieOptions());
  revalidatePath("/", "layout");
  redirect(`/tasks?added=1`);
}
