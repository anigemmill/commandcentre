import { describe, expect, it } from "vitest";
import { type BrandInput, buildTheme, contrast, contrastProblems, DEFAULT_BRAND, ensureContrast, normaliseHex, themeCss } from "./theme";

/*
  Every business gets a readable screen, whatever its brand colours. These are deliberately awkward
  brands: neon, pale, saturated red, mid grey, white, black, identical brand and highlight.
*/
const BRANDS: [string, BrandInput][] = [
  ["Outside In default", DEFAULT_BRAND],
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
});
