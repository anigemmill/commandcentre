import { describe, expect, it } from "vitest";
import { AGENTS } from "./agents";
import { CHANNEL_NAMES, CONTRIBUTION, KPIS, THREAD_STEPS, THREADS, campaigns, channelRows, content, discoverability, insights, keyDatesIn } from "./channels";
import { demoData } from "./data";

const today = "2026-12-14";
const objectiveIds = demoData(today).objectives.map((o) => o.id);

describe("sample channel data", () => {
  it("covers every objective with KPIs, a full ten-step thread and a channel row", () => {
    for (const id of objectiveIds) {
      expect(KPIS[id]?.length, id).toBeGreaterThan(0);
      expect(THREADS[id]).toHaveLength(THREAD_STEPS.length);
      expect(CONTRIBUTION[id]).toHaveLength(CHANNEL_NAMES.length);
    }
  });

  it("follows the brand view", () => {
    expect(discoverability("ahua", today).findings.every((f) => f.brand === "ahua")).toBe(true);
    expect(channelRows("waimangu").every((r) => r.brand === "waimangu")).toBe(true);
    expect(content("nzmaci", today).every((k) => k.brand === "nzmaci")).toBe(true);
    // Group-wide insight shows in every brand view.
    expect(insights("ahua", today).some((i) => i.brand === "group")).toBe(true);
  });

  it("links every campaign to a real objective of the same brand", () => {
    const objectives = demoData(today).objectives;
    for (const c of campaigns("all", today)) expect(objectives.find((o) => o.id === c.objective)?.brand_id).toBe(c.brand);
  });

  it("never mixes platform claims into verified revenue", () => {
    // A row's verified figure is its own column; claimed revenue is only ever on paid channels.
    for (const r of channelRows("all")) if (r.claimed !== null) expect(r.spend).not.toBeNull();
  });

  it("lists the fixed-date public holidays in December", () => {
    expect(keyDatesIn("2026-12").map((k) => k.date)).toEqual(["2026-12-25", "2026-12-26"]);
  });

  it("has the seven agents, in order", () => {
    expect(AGENTS.map((a) => a.number)).toEqual(["01", "02", "03", "04", "05", "06", "07"]);
  });
});
