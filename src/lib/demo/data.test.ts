import { describe, expect, it } from "vitest";
import { addDays, demoData, todayNz } from "./data";

describe("demo data", () => {
  const d = demoData("2026-12-14");

  it("has the team's 17 tasks, 3 objectives and 2 workspaces", () => {
    expect(d.tasks).toHaveLength(17);
    expect(d.objectives).toHaveLength(3);
    expect(d.spaces.map((s) => s.name)).toEqual(["Brand and website", "Summer season"]);
  });

  it("derives the Today counts from the tasks, as the real dashboard does", () => {
    expect(d.counts).toEqual({ due_today: 3, overdue: 2, blocked: 1, open: 13, done_week: 4 });
  });

  it("computes objective progress from linked tasks only", () => {
    const fill = d.objectives.find((o) => o.id === "fill")!;
    expect([fill.tasks_done, fill.tasks_total]).toEqual([1, 9]);
  });

  it("keeps dates relative to today", () => {
    expect(d.tasks.find((t) => t.title.startsWith("Update January"))!.due_date).toBe("2026-12-12");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(todayNz(new Date("2026-12-13T12:00:00Z"))).toBe("2026-12-14"); // NZDT is UTC+13
  });

  it("summarises each person's open, due-this-week, overdue and blocked tasks", () => {
    const sophie = d.people.find((p) => p.id === "sophie")!;
    expect([sophie.open.length, sophie.due_week, sophie.overdue, sophie.blocked]).toEqual([2, 2, 1, 0]);
    expect(sophie.open[0].title).toBe("Send summer rates to inbound tour operators"); // soonest first
    expect(d.people.reduce((n, p) => n + p.open.length, 0)).toBe(d.counts.open);
  });

  it("puts overdue, urgent and blocked work in focus", () => {
    expect(d.focus.map((t) => t.title)).toEqual(
      expect.arrayContaining(["Update January tour times on the website", "Confirm photographer for the summer content shoot", "Check new tour copy with the cultural advisor"]),
    );
  });
});
