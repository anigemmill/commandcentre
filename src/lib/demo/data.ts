/*
  TEST DATA for the team demo of Online, set up as Te Puia (owner's request, 13 Dec 2026). Te Puia is
  a real organisation; only its name, public description and brand names are real here. The people, workspaces,
  objectives and tasks are invented, generic marketing work, shaped like Online's development seed
  (claude/cc-mvp scripts/dev-seed.ts), with dates relative to today in New Zealand. Nothing is saved;
  every screen says "test data". No cultural content is invented: tasks that touch it go to the
  cultural advisor. Replaced by the real app (and its database) once Online is deployed.
*/
import type { ObjectiveStatus, TaskPriority, TaskStatus } from "@/server/task-options";

export const HOME_TIMEZONE = "Pacific/Auckland";

export const org = { id: "te-puia", name: "Te Puia", role: "Owner", about: "Te Puia, Rotorua: geothermal valley and home of the New Zealand Māori Arts and Crafts Institute" };
export const person = { name: "Ani", email: "ani@example.test", role: "AI Innovation and Digital Content Manager" };
/*
  The marketing team, in the shape the owner described (13 Dec 2026): a General Manager and four direct
  reports. Ani is the real person using the demo. Everyone else is a test person named after their role:
  colleagues' real names are never committed to this public repository (owner, 13 Dec 2026).
*/
export const team = [
  { id: "ani", name: "Ani", role: "AI Innovation and Digital Content Manager" },
  { id: "growth", name: "Growth Manager (Test)", role: "Growth and Performance Manager" },
  { id: "comms", name: "Comms Co-ordinator (Test)", role: "Marketing and Comms Co-ordinator" },
  { id: "brandmgr", name: "Brand Manager (Test)", role: "Communications and Brand Manager" },
  { id: "gm", name: "General Manager (Test)", role: "General Manager" },
] as const;
export type PersonId = (typeof team)[number]["id"];
const people = Object.fromEntries(team.map((p) => [p.id, p.name])) as Record<PersonId, string>;

/*
  The brands Te Puia's team runs (owner, 13 Dec 2026). Only the names are real. Everything filed under
  them is test data. Every task and objective belongs to one brand. The demo shows one brand at a time
  or all of them together.
*/
export const brands = [
  { id: "te-puia", name: "Te Puia", short: "Te Puia" },
  { id: "nzmaci", name: "New Zealand Māori Arts & Crafts Institute", short: "NZMACI" },
  { id: "waimangu", name: "Waimangu Volcanic Valley", short: "Waimangu" },
  { id: "ahua", name: "Āhua Gallery", short: "Āhua Gallery" },
] as const;
export type BrandId = (typeof brands)[number]["id"];
export type BrandView = BrandId | "all";
export const isBrandId = (v: unknown): v is BrandId => brands.some((b) => b.id === v);
const brandName = (id: BrandId) => brands.find((b) => b.id === id)!.name;
/** "All brands", or the brand's name. */
export const viewName = (view: BrandView) => (view === "all" ? "All brands" : brandName(view));

/** The kind of work a task is: shown as a tag and used as a filter. */
export const AREAS = ["AI discoverability", "Campaigns", "Content", "Email", "Social", "Trade", "Website"] as const;
export type Area = (typeof AREAS)[number];

export type Workspace = { id: string; name: string; icon: "brand" | "season" };
export const workspaces: Workspace[] = [
  { id: "brand-and-website", name: "Brand and website", icon: "brand" },
  { id: "summer-season", name: "Summer season", icon: "season" },
];

/** Today's date in New Zealand as YYYY-MM-DD. */
export function todayNz(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: HOME_TIMEZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}
export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export type Objective = { id: string; brand_id: BrandId; brand_name: string; title: string; workspace_id: string; workspace_name: string; target_date: string; owner_name: string; status: ObjectiveStatus; tasks_done: number; tasks_total: number };
export type Task = { added?: boolean; id: string; brand_id: BrandId; brand_name: string; owner_id: PersonId; title: string; workspace_id: string; workspace_name: string; objective_id: string | null; objective_title: string | null; priority: TaskPriority; due_date: string | null; status: TaskStatus; owner_name: string; area: Area; description: null; completed_hours_ago?: number };

const ws = (id: string) => workspaces.find((w) => w.id === id)!.name;

const OBJECTIVES: { id: string; brand: BrandId; title: string; workspace_id: string; target: number }[] = [
  { id: "fill", brand: "te-puia", title: "Grow summer guided-tour bookings by 15%", workspace_id: "summer-season", target: 45 },
  { id: "reviews", brand: "te-puia", title: "Be recommended in AI answers for 'things to do in Rotorua'", workspace_id: "summer-season", target: 70 },
  { id: "site", brand: "te-puia", title: "Relaunch the bookings website", workspace_id: "brand-and-website", target: 28 },
  { id: "institute-pages", brand: "nzmaci", title: "Give the institute its own pages on the new website", workspace_id: "brand-and-website", target: 35 },
  { id: "waimangu-summer", brand: "waimangu", title: "Grow Waimangu summer bookings by 10%", workspace_id: "summer-season", target: 50 },
  { id: "gallery-enquiries", brand: "ahua", title: "Double online enquiries for Āhua Gallery", workspace_id: "brand-and-website", target: 60 },
];

type Seed = [brand: BrandId, workspace: string, title: string, objective: string | null, priority: TaskPriority, due: number | null, status: TaskStatus, owner: PersonId, area: Area, completedHoursAgo?: number];
const TASKS: Seed[] = [
  ["te-puia", "summer-season", "Confirm photographer for the summer content shoot", "fill", "urgent", 0, "todo", "comms", "Content"],
  ["te-puia", "summer-season", "Send the summer offer to past visitors", "fill", "high", 0, "in_progress", "growth", "Email"],
  ["te-puia", "summer-season", "Update January tour times on the website", "fill", "normal", -2, "todo", "ani", "Website"],
  ["te-puia", "summer-season", "Act on the latest Findable report's top three fixes", "reviews", "normal", 2, "todo", "ani", "AI discoverability"],
  ["te-puia", "summer-season", "Check new tour copy with the cultural advisor", "reviews", "high", 6, "blocked", "brandmgr", "Content"],
  ["te-puia", "summer-season", "Brief the summer video with Reel Deal", "fill", "normal", 9, "todo", "ani", "Content"],
  ["te-puia", "summer-season", "Refresh printed visitor guides", null, "low", 15, "todo", "comms", "Campaigns"],
  ["te-puia", "summer-season", "Follow up trade enquiries from Australian wholesalers", "fill", "high", 1, "todo", "gm", "Trade"],
  ["te-puia", "summer-season", "Send summer rates to inbound tour operators", "fill", "normal", -1, "todo", "growth", "Trade"],
  ["te-puia", "summer-season", "Prepare the group bookings pack for schools", "fill", "normal", 4, "todo", "comms", "Campaigns"],
  ["te-puia", "summer-season", "Confirm cruise-ship shore excursion allocations", "fill", "high", 0, "todo", "gm", "Trade"],
  ["te-puia", "summer-season", "Draft summer tour descriptions", "fill", "normal", null, "done", "brandmgr", "Content", 23],
  ["te-puia", "summer-season", "Answer common visitor questions on the website", "reviews", "normal", null, "done", "ani", "AI discoverability", 13],
  ["te-puia", "summer-season", "Review last month's direct and agent bookings", null, "normal", null, "done", "growth", "Campaigns", 30],
  ["te-puia", "brand-and-website", "Choose the booking platform", "site", "high", 3, "in_review", "growth", "Website"],
  ["te-puia", "brand-and-website", "Write the plan-your-visit page", "site", "normal", 12, "todo", "ani", "Website"],
  ["te-puia", "brand-and-website", "Gather approved photos for the new site", "site", "normal", null, "done", "brandmgr", "Website", 7],
  ["nzmaci", "brand-and-website", "Draft the institute's pages for the new website", "institute-pages", "normal", 5, "todo", "ani", "Website"],
  ["nzmaci", "brand-and-website", "Check the institute's page copy with the cultural advisor", "institute-pages", "high", 8, "todo", "brandmgr", "Content"],
  ["nzmaci", "summer-season", "Send the institute's school-group information to teachers", null, "normal", 2, "in_progress", "comms", "Email"],
  ["nzmaci", "brand-and-website", "Gather approved photos of the institute", "institute-pages", "normal", null, "done", "brandmgr", "Content", 40],
  ["waimangu", "summer-season", "Update Waimangu's summer opening hours online", "waimangu-summer", "high", 0, "todo", "ani", "Website"],
  ["waimangu", "summer-season", "Send Waimangu summer rates to inbound tour operators", "waimangu-summer", "normal", 3, "todo", "growth", "Trade"],
  ["waimangu", "summer-season", "Plan Waimangu's summer social posts", "waimangu-summer", "normal", 7, "todo", "comms", "Social"],
  ["waimangu", "summer-season", "Brief a Waimangu walk video with Reel Deal", "waimangu-summer", "low", 14, "todo", "ani", "Content"],
  ["ahua", "brand-and-website", "Photograph new works for the Āhua Gallery website, with the artists' permission", "gallery-enquiries", "normal", 4, "todo", "comms", "Content"],
  ["ahua", "brand-and-website", "Add an enquiry form to the Āhua Gallery pages", "gallery-enquiries", "high", -1, "blocked", "growth", "Website"],
  ["ahua", "summer-season", "Write the Āhua Gallery December newsletter", null, "normal", 6, "todo", "comms", "Email"],
];

/*
  Tasks added with "Create" in the demo. Kept in a cookie in that browser only (no database), at most
  MAX_ADDED_TASKS, and cleared by "Reset demo data". Parsed strictly: anything unexpected is dropped.
*/
export const MAX_ADDED_TASKS = 12;
export const MAX_TITLE = 120;
export type AddedTask = { title: string; brand: BrandId; area: Area; owner: PersonId; priority: TaskPriority; due: string | null; objective: string | null };
const isDate = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
export const isPersonId = (v: unknown): v is PersonId => team.some((p) => p.id === v);
export const isArea = (v: unknown): v is Area => (AREAS as readonly unknown[]).includes(v);
export const isPriority = (v: unknown): v is TaskPriority => ["low", "normal", "high", "urgent"].includes(v as string);
export function validAddedTask(v: unknown): AddedTask | null {
  if (!v || typeof v !== "object") return null;
  const o = v as Record<string, unknown>;
  const title = typeof o.title === "string" ? o.title.trim().slice(0, MAX_TITLE) : "";
  if (!title || !isBrandId(o.brand) || !isArea(o.area) || !isPersonId(o.owner) || !isPriority(o.priority)) return null;
  const objective = typeof o.objective === "string" && OBJECTIVES.some((x) => x.id === o.objective && x.brand === o.brand) ? o.objective : null;
  return { title, brand: o.brand, area: o.area, owner: o.owner, priority: o.priority, due: isDate(o.due) ? o.due : null, objective };
}
export function parseAddedTasks(raw: string | undefined): AddedTask[] {
  if (!raw) return [];
  try {
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list.map(validAddedTask).filter((t): t is AddedTask => t !== null).slice(0, MAX_ADDED_TASKS) : [];
  } catch {
    return [];
  }
}
/** Objectives a new task can be linked to (id, brand, title). */
export const objectiveOptions = OBJECTIVES.map((o) => ({ id: o.id, brand: o.brand, title: o.title }));

/** The demo's data for one brand, or for all brands together (the default), plus any tasks added in this browser. */
export function demoData(today = todayNz(), brand: BrandView = "all", added: AddedTask[] = []) {
  const inView = (b: BrandId) => brand === "all" || b === brand;
  const extra: Task[] = added.map((a, i) => ({
    added: true,
    id: `n${i + 1}`,
    brand_id: a.brand,
    brand_name: brandName(a.brand),
    owner_id: a.owner,
    title: a.title,
    workspace_id: "brand-and-website",
    workspace_name: ws("brand-and-website"),
    objective_id: a.objective,
    objective_title: a.objective ? OBJECTIVES.find((x) => x.id === a.objective)!.title : null,
    priority: a.priority,
    due_date: a.due,
    status: "todo",
    owner_name: people[a.owner],
    area: a.area,
    description: null,
  }));
  const seeded: Task[] = TASKS.map(([b, w, title, o, priority, due, status, owner, area, hours], i) => ({
    id: `t${i + 1}`,
    brand_id: b,
    brand_name: brandName(b),
    owner_id: owner,
    title,
    workspace_id: w,
    workspace_name: ws(w),
    objective_id: o,
    objective_title: o ? OBJECTIVES.find((x) => x.id === o)!.title : null,
    priority,
    due_date: due === null ? null : addDays(today, due),
    status,
    owner_name: people[owner],
    area,
    description: null,
    completed_hours_ago: hours,
  }));
  const tasks = [...seeded, ...extra].filter((t) => inView(t.brand_id));
  const objectives: Objective[] = OBJECTIVES.filter((o) => inView(o.brand)).map((o) => {
    const linked = tasks.filter((t) => t.objective_id === o.id);
    return {
      id: o.id,
      brand_id: o.brand,
      brand_name: brandName(o.brand),
      title: o.title,
      workspace_id: o.workspace_id,
      workspace_name: ws(o.workspace_id),
      target_date: addDays(today, o.target),
      owner_name: people.ani,
      status: "active",
      tasks_done: linked.filter((t) => t.status === "done").length,
      tasks_total: linked.length,
    };
  });
  const open = tasks.filter((t) => t.status !== "done");
  const counts = {
    due_today: open.filter((t) => t.due_date === today).length,
    overdue: open.filter((t) => t.due_date !== null && t.due_date < today).length,
    blocked: open.filter((t) => t.status === "blocked").length,
    open: open.length,
    done_week: tasks.filter((t) => t.status === "done").length,
  };
  const priorityRank: Record<TaskPriority, number> = { urgent: 0, high: 1, normal: 2, low: 3 };
  const focus = open
    .filter((t) => t.status === "blocked" || t.priority === "urgent" || (t.due_date !== null && t.due_date <= addDays(today, 3)))
    .sort((a, b) => (a.due_date ?? "9999").localeCompare(b.due_date ?? "9999") || priorityRank[a.priority] - priorityRank[b.priority]);
  const upcoming = open
    .filter((t) => t.due_date !== null && t.due_date > today && t.due_date <= addDays(today, 30))
    .sort((a, b) => a.due_date!.localeCompare(b.due_date!));
  const spaces = workspaces.map((w) => ({
    ...w,
    open_tasks: open.filter((t) => t.workspace_id === w.id).length,
    active_objectives: objectives.filter((o) => o.workspace_id === w.id).length,
  }));
  const activity = tasks
    .filter((t) => t.status === "done" && t.completed_hours_ago !== undefined)
    .sort((a, b) => a.completed_hours_ago! - b.completed_hours_ago!)
    .map((t) => ({ actor: t.owner_name, verb: "completed", title: t.title, workspace_name: t.workspace_name, brand_name: t.brand_name, hours_ago: t.completed_hours_ago! }));
  const weekEnd = addDays(today, 7);
  const roster = team.map((p) => {
    const mine = open.filter((t) => t.owner_id === p.id).sort((a, b) => (a.due_date ?? "9999").localeCompare(b.due_date ?? "9999"));
    return {
      ...p,
      open: mine,
      due_week: mine.filter((t) => t.due_date !== null && t.due_date <= weekEnd).length,
      overdue: mine.filter((t) => t.due_date !== null && t.due_date < today).length,
      blocked: mine.filter((t) => t.status === "blocked").length,
      done: tasks.filter((t) => t.owner_id === p.id && t.status === "done").length,
    };
  });
  const brandSummary = brands.filter((b) => inView(b.id)).map((b) => ({
    ...b,
    open_tasks: open.filter((t) => t.brand_id === b.id).length,
    overdue: open.filter((t) => t.brand_id === b.id && t.due_date !== null && t.due_date < today).length,
    objectives: objectives.filter((o) => o.brand_id === b.id).length,
  }));
  return { today, brand, tasks, objectives, counts, focus, upcoming, spaces, activity, people: roster, brands: brandSummary };
}
