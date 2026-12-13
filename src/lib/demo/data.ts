/*
  TEST DATA for the team demo of Online, set up as Te Puia (owner's request, 13 Dec 2026). Te Puia is
  a real organisation; only its name and public description are real here. The people, workspaces,
  objectives and tasks are invented, generic marketing work, shaped like Online's development seed
  (claude/cc-mvp scripts/dev-seed.ts), with dates relative to today in New Zealand. Nothing is saved;
  every screen says "test data". No cultural content is invented: tasks that touch it go to the
  cultural advisor. Replaced by the real app (and its database) once Online is deployed.
*/
import type { ObjectiveStatus, TaskPriority, TaskStatus } from "@/server/task-options";

export const HOME_TIMEZONE = "Pacific/Auckland";

export const org = { id: "te-puia", name: "Te Puia", role: "Owner", about: "Te Puia, Rotorua: geothermal valley and home of the New Zealand Māori Arts and Crafts Institute" };
export const person = { name: "Ani", email: "ani@example.test" };
/* The sales and marketing team. Ani is the real person using the demo; everyone else is a test person. */
export const team = [
  { id: "ani", name: "Ani", role: "Marketing lead" },
  { id: "ben", name: "Ben Test", role: "Marketing coordinator" },
  { id: "hana", name: "Hana Test", role: "Sales manager" },
  { id: "tama", name: "Tama Test", role: "Digital marketing" },
  { id: "sophie", name: "Sophie Test", role: "Trade and partnerships sales" },
  { id: "liam", name: "Liam Test", role: "Content and social" },
] as const;
type PersonId = (typeof team)[number]["id"];
const people = Object.fromEntries(team.map((p) => [p.id, p.name])) as Record<PersonId, string>;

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

export type Objective = { id: string; title: string; workspace_id: string; workspace_name: string; target_date: string; owner_name: string; status: ObjectiveStatus; tasks_done: number; tasks_total: number };
export type Task = { id: string; owner_id: PersonId; title: string; workspace_id: string; workspace_name: string; objective_id: string | null; objective_title: string | null; priority: TaskPriority; due_date: string | null; status: TaskStatus; owner_name: string; description: null; completed_hours_ago?: number };

const ws = (id: string) => workspaces.find((w) => w.id === id)!.name;

const OBJECTIVES = [
  { id: "fill", title: "Grow summer guided-tour bookings by 15%", workspace_id: "summer-season", target: 45 },
  { id: "reviews", title: "Be recommended in AI answers for 'things to do in Rotorua'", workspace_id: "summer-season", target: 70 },
  { id: "site", title: "Relaunch the bookings website", workspace_id: "brand-and-website", target: 28 },
] as const;

type Seed = [workspace: string, title: string, objective: string | null, priority: TaskPriority, due: number | null, status: TaskStatus, owner: PersonId, completedHoursAgo?: number];
const TASKS: Seed[] = [
  ["summer-season", "Confirm photographer for the summer content shoot", "fill", "urgent", 0, "todo", "liam"],
  ["summer-season", "Send the summer offer to past visitors", "fill", "high", 0, "in_progress", "tama"],
  ["summer-season", "Update January tour times on the website", "fill", "normal", -2, "todo", "tama"],
  ["summer-season", "Act on the latest Findable report's top three fixes", "reviews", "normal", 2, "todo", "ben"],
  ["summer-season", "Check new tour copy with the cultural advisor", "reviews", "high", 6, "blocked", "liam"],
  ["summer-season", "Brief the summer video with Reel Deal", "fill", "normal", 9, "todo", "ani"],
  ["summer-season", "Refresh printed visitor guides", null, "low", 15, "todo", "ben"],
  ["summer-season", "Follow up trade enquiries from Australian wholesalers", "fill", "high", 1, "todo", "sophie"],
  ["summer-season", "Send summer rates to inbound tour operators", "fill", "normal", -1, "todo", "sophie"],
  ["summer-season", "Prepare the group bookings pack for schools", "fill", "normal", 4, "todo", "hana"],
  ["summer-season", "Confirm cruise-ship shore excursion allocations", "fill", "high", 0, "todo", "hana"],
  ["summer-season", "Draft summer tour descriptions", "fill", "normal", null, "done", "liam", 23],
  ["summer-season", "Answer common visitor questions on the website", "reviews", "normal", null, "done", "ben", 13],
  ["summer-season", "Review last month's direct and agent bookings", null, "normal", null, "done", "hana", 30],
  ["brand-and-website", "Choose the booking platform", "site", "high", 3, "in_review", "ani"],
  ["brand-and-website", "Write the plan-your-visit page", "site", "normal", 12, "todo", "tama"],
  ["brand-and-website", "Gather approved photos for the new site", "site", "normal", null, "done", "ben", 7],
];

export function demoData(today = todayNz()) {
  const tasks: Task[] = TASKS.map(([w, title, o, priority, due, status, owner, hours], i) => ({
    id: `t${i + 1}`,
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
    description: null,
    completed_hours_ago: hours,
  }));
  const objectives: Objective[] = OBJECTIVES.map((o) => {
    const linked = tasks.filter((t) => t.objective_id === o.id);
    return {
      id: o.id,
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
    .map((t) => ({ actor: t.owner_name, verb: "completed", title: t.title, workspace_name: t.workspace_name, hours_ago: t.completed_hours_ago! }));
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
  return { today, tasks, objectives, counts, focus, upcoming, spaces, activity, people: roster };
}
