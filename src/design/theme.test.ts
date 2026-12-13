import { describe, expect, it } from "vitest";
import { type BrandInput, buildTheme, contrast, contrastProblems, DEFAULT_BRAND, ensureContrast, normaliseHex, TE_PUIA_DEMO_BRAND, themeCss } from "./theme";

/*
  Every business gets a readable screen, whatever its brand colours. These are deliberately awkward
  brands: neon, pale, saturated red, mid grey, white, black, identical brand and highlight.
*/
const BRANDS: [string, BrandInput][] = [
  ["Outside In (Terracotta Rose)", DEFAULT_BRAND],
  ["forest + lime, no extras", { brand: "#163328", highlight: "#c6f36b" }],
  ["every optional colour awkward", { brand: "#ffffff", highlight: "#fffff0", action: "#ffff00", canvas: "#000000", ink: "#ffffff", soft: "#111111" }],
  ["forest + green", { brand: "#163300", highlight: "#9fe870" }],
  ["black + neon yellow", { brand: "#111a0a", highlight: "#d6ff00" }],
  ["navy + coral", { brand: "#1d2b5a", highlight: "#ff6b5b", canvas: "#fbf7f2" }],
  ["yellow brand (too light to be a panel)", { brand: "#ffd400", highlight: "#222222" }],
  ["red + pale pink", { brand: "#e10600", highlight: "#ffe4e1" }],
  ["mid grey + mid grey", { brand: "#777777", highlight: "#777777" }],
  ["white + white", { brand: "#ffffff", highlight: "#ffffff", canvas: "#ffffff" }],
  ["black + black", { brand: "#000000", highlight: "#000000", canvas: "#000000" }],
  ["purple + teal, dark canvas", { brand: "#4b1d8f", highlight: "#2dd4bf", canvas: "#202020" }],
];

describe("theme engine", () => {
  for (const [name, brand] of BRANDS) {
    it(`${name}: every pair meets WCAG contrast, light and dark`, () => {
      const { light, dark } = buildTheme(brand);
      expect(contrastProblems(light)).toEqual([]);
      expect(contrastProblems(dark)).toEqual([]);
    });
  }

  it("keeps status colours the same for every business", () => {
    const a = buildTheme(DEFAULT_BRAND).light;
    const b = buildTheme({ brand: "#e10600", highlight: "#ffe4e1" }).light;
    for (const k of ["--cc-danger", "--cc-success", "--cc-warning", "--cc-info"]) expect(b[k]).toBe(a[k]);
  });

  it("keeps a brand's own colours when they already work", () => {
    const t = buildTheme({ brand: "#163300", highlight: "#9fe870" }).light;
    expect(t["--cc-brand"]).toBe("#163300");
    expect(t["--cc-highlight"]).toBe("#9fe870");
  });

  it("uses Outside In's guideline colours as given, deepening only the orange button shade", () => {
    const t = buildTheme(DEFAULT_BRAND).light;
    expect(t["--cc-brand"]).toBe("#6d0101"); // maroon band
    expect(t["--cc-highlight"]).toBe("#f9b8cd"); // pink on maroon
    expect(t["--cc-bg"]).toBe("#f4efe8"); // off-white
    expect(t["--cc-text"]).toBe("#3b1e19"); // brown
    expect(t["--cc-surface-muted"]).toBe("#d7e6f2"); // pale blue
    // Cream on the guideline orange is 4.0:1; buttons use the nearest orange that reaches 4.5:1.
    expect(contrast("#e0421e", t["--cc-on-action"])).toBeLessThan(4.5);
    expect(contrast(t["--cc-action"], t["--cc-on-action"])).toBeGreaterThanOrEqual(4.5);
    expect(contrast(t["--cc-action"], "#e0421e")).toBeLessThan(1.25);
  });

  it("gives both modes the same set of tokens", () => {
    const { light, dark } = buildTheme(DEFAULT_BRAND);
    expect(Object.keys(dark).sort()).toEqual(Object.keys(light).sort());
  });

  it("only ever emits validated colours into CSS (no injection through brand input)", () => {
    const css = themeCss({ brand: "red;}body{display:none", highlight: "#abc", canvas: "url(x)" });
    expect(css).not.toMatch(/display:none|url\(/);
    expect(css).toContain("--cc-highlight:#");
    expect(normaliseHex("#ABC")).toBe("#aabbcc");
    expect(normaliseHex("javascript:")).toBeNull();
  });

  it("ensureContrast moves only as far as needed", () => {
    const c = ensureContrast("#c6f36b", "#ffffff", 4.5, "darken");
    expect(contrast(c, "#ffffff")).toBeGreaterThanOrEqual(4.5);
    expect(contrast(c, "#ffffff")).toBeLessThan(4.7);
  });

  it("draws the OI mark only in Outside In's approved colours", () => {
    expect(buildTheme(DEFAULT_BRAND).light["--cc-mark"]).toBe("#e0421e");
    for (const [, b] of BRANDS) {
      const { light, dark } = buildTheme(b);
      for (const p of [light, dark]) expect(["#e0421e", "#3b1e19", "#f4efe8"]).toContain(p["--cc-mark"]);
    }
    expect(buildTheme({ brand: "#163328", highlight: "#c6f36b" }).light["--cc-mark"]).toBe("#3b1e19");
  });
});


describe("Te Puia Group demo palette", () => {
  it("passes every contrast rule in light and dark mode", () => {
    const { light, dark } = buildTheme(TE_PUIA_DEMO_BRAND);
    expect(contrastProblems(light)).toEqual([]);
    expect(contrastProblems(dark)).toEqual([]);
  });
});
