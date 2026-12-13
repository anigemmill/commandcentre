import { describe, expect, it } from "vitest";
import { addDays, AREAS, brands, demoData, team, todayNz } from "./data";

describe("demo data: one brand (Te Puia)", () => {
  const d = demoData("2026-12-14", "te-puia");

  it("has Te Puia's 17 tasks, 3 objectives and 2 workspaces", () => {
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
    const growth = d.people.find((p) => p.id === "growth")!;
    expect([growth.open.length, growth.due_week, growth.overdue, growth.blocked]).toEqual([3, 3, 1, 0]);
    expect(growth.open[0].title).toBe("Send summer rates to inbound tour operators"); // soonest first
    expect(d.people.reduce((n, p) => n + p.open.length, 0)).toBe(d.counts.open);
  });

  it("puts overdue, urgent and blocked work in focus", () => {
    expect(d.focus.map((t) => t.title)).toEqual(
      expect.arrayContaining(["Update January tour times on the website", "Confirm photographer for the summer content shoot", "Check new tour copy with the cultural advisor"]),
    );
  });
});

describe("demo data: brands", () => {
  const all = demoData("2026-12-14");
  const each = brands.map((b) => demoData("2026-12-14", b.id));

  it("has the four brands the team runs", () => {
    expect(brands.map((b) => b.name)).toEqual(["Te Puia", "New Zealand Māori Arts & Crafts Institute", "Waimangu Volcanic Valley", "Āhua Gallery"]);
  });

  it("shows all brands by default, and each brand adds up to the whole", () => {
    expect(all.brand).toBe("all");
    expect(each.reduce((n, d) => n + d.tasks.length, 0)).toBe(all.tasks.length);
    expect(each.reduce((n, d) => n + d.objectives.length, 0)).toBe(all.objectives.length);
    for (const k of ["due_today", "overdue", "blocked", "open", "done_week"] as const) {
      expect(each.reduce((n, d) => n + d.counts[k], 0)).toBe(all.counts[k]);
    }
  });

  it("keeps one brand's work out of another's view", () => {
    for (const [i, d] of each.entries()) {
      expect(d.tasks.length).toBeGreaterThan(0);
      expect(new Set(d.tasks.map((t) => t.brand_id))).toEqual(new Set([brands[i].id]));
      expect(d.objectives.every((o) => o.brand_id === brands[i].id)).toBe(true);
      expect(d.people.flatMap((p) => p.open).every((t) => t.brand_id === brands[i].id)).toBe(true);
    }
  });

  it("links tasks only to objectives of the same brand", () => {
    for (const t of all.tasks.filter((t) => t.objective_id)) {
      expect(all.objectives.find((o) => o.id === t.objective_id)!.brand_id).toBe(t.brand_id);
    }
  });

  it("summarises open work per brand", () => {
    expect(all.brands.map((b) => b.open_tasks)).toEqual(each.map((d) => d.counts.open));
  });
});

describe("demo data: team and areas", () => {
  it("has the team's shape: Ani and four test people named after their roles", () => {
    expect(team.map((p) => p.role)).toEqual([
      "AI Innovation and Digital Content Manager",
      "Growth and Performance Manager",
      "Marketing and Comms Co-ordinator",
      "Communications and Brand Manager",
      "General Manager",
    ]);
    // Colleagues' real names are never committed to this public repository (owner, 13 Dec 2026).
    expect(team.filter((p) => p.id !== "ani").every((p) => p.name.endsWith("(Test)"))).toBe(true);
  });

  it("gives every task one of the known areas", () => {
    expect(demoData("2026-12-14").tasks.every((t) => (AREAS as readonly string[]).includes(t.area))).toBe(true);
  });
});
