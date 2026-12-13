import { describe, expect, it } from "vitest";
import { addDays, demoData, todayNz } from "./data";

describe("demo data", () => {
  const d = demoData("2026-12-14");

  it("matches Online's seed: 12 tasks, 3 objectives, 2 workspaces", () => {
    expect(d.tasks).toHaveLength(12);
    expect(d.objectives).toHaveLength(3);
    expect(d.spaces.map((s) => s.name)).toEqual(["Brand and website", "Summer season"]);
  });

  it("derives the Today counts from the tasks, as the real dashboard does", () => {
    expect(d.counts).toEqual({ due_today: 2, overdue: 1, blocked: 1, open: 9, done_week: 3 });
  });

  it("computes objective progress from linked tasks only", () => {
    const fill = d.objectives.find((o) => o.id === "fill")!;
    expect([fill.tasks_done, fill.tasks_total]).toEqual([1, 5]);
  });

  it("keeps dates relative to today", () => {
    expect(d.tasks.find((t) => t.title.startsWith("Update January"))!.due_date).toBe("2026-12-12");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(todayNz(new Date("2026-12-13T12:00:00Z"))).toBe("2026-12-14"); // NZDT is UTC+13
  });

  it("puts overdue, urgent and blocked work in focus", () => {
    expect(d.focus.map((t) => t.title)).toEqual(
      expect.arrayContaining(["Update January tour times on the website", "Confirm photographer for the summer content shoot", "Check new tour copy with the cultural advisor"]),
    );
  });
});
