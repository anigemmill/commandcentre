/*
  Theme engine: one structure, a palette per business (decision 2026-11-29, docs/decisions.md).

  A business gives two colours (and optionally a page tint):
  - brand:     its deep colour. Fills the navigation, the dashboard's lead panel and progress; used for
               links and emphasis on light pages.
  - highlight: its bright colour. Primary buttons, the selected navigation item, key figures on brand
               panels, soft highlights.
  - canvas:    optional page background tint (light mode).

  Everything else is derived. Each derived colour is pushed lighter or darker until it meets the WCAG
  2.2 contrast it needs (4.5:1 text, 3:1 controls and focus), so no brand can produce an unreadable
  screen. Status colours (success, warning, danger, info) are fixed for every business: a red brand
  must never make everything look overdue. Pure functions, no DOM: used by the server (per-request CSS),
  the brand settings preview (browser) and the tests.
*/

export type BrandInput = { brand: string; highlight: string; canvas?: string | null };
export type Palette = Record<string, string>; // --cc-* name → value

export const DEFAULT_BRAND: { brand: string; highlight: string; canvas: string } = { brand: "#163328", highlight: "#c6f36b", canvas: "#f3f4ee" };

const HEX = /^#[0-9a-f]{6}$/i;
export const isHex = (v: unknown): v is string => typeof v === "string" && HEX.test(v);
export function normaliseHex(v: string): string | null {
  const s = v.trim().toLowerCase();
  if (/^#?[0-9a-f]{3}$/.test(s)) return "#" + s.replace("#", "").split("").map((c) => c + c).join("");
  if (/^#?[0-9a-f]{6}$/.test(s)) return s.startsWith("#") ? s : `#${s}`;
  return null;
}

/* ---------- colour maths ---------- */
type RGB = [number, number, number];
const rgb = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB;
const hex = (c: RGB) => "#" + c.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0")).join("");
export function luminance(h: string) {
  const [r, g, b] = rgb(h).map((v) => v / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
/** t = 0 → a, t = 1 → b */
export function mix(a: string, b: string, t: number) {
  const [x, y] = [rgb(a), rgb(b)];
  return hex([0, 1, 2].map((i) => x[i] + (y[i] - x[i]) * t) as RGB);
}

/**
 * The colour closest to `color` that reaches `target` contrast against every colour in `against`,
 * moving towards black or white (whichever gets there; the preferred direction first).
 */
export function ensureContrast(color: string, against: string | string[], target: number, prefer: "darken" | "lighten" = "darken") {
  const list = Array.isArray(against) ? against : [against];
  const ok = (c: string) => list.every((b) => contrast(c, b) >= target);
  if (ok(color)) return color;
  const order = prefer === "darken" ? ["#000000", "#ffffff"] : ["#ffffff", "#000000"];
  for (const end of order) {
    if (!ok(end)) continue;
    let lo = 0;
    let hi = 1; // binary search for the smallest step that passes
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      if (ok(mix(color, end, mid))) hi = mid;
      else lo = mid;
    }
    return mix(color, end, hi);
  }
  // Unreachable target (only possible for very high targets against mid greys): best endpoint.
  return order.map((e) => [e, Math.min(...list.map((b) => contrast(e, b)))] as const).sort((a, b) => b[1] - a[1])[0][0];
}

/* ---------- fixed for every business ---------- */
const STATUS_LIGHT = { success: "#2f6b45", warning: "#8a5a00", danger: "#a33a2b", info: "#2d5b7a" };
const STATUS_DARK = { success: "#9fd1ae", warning: "#e6c07a", danger: "#f0a493", info: "#9ec3dd" };
const CHART_LIGHT = ["#3e5c7a", "#a0523a", "#55695a", "#9a6a12", "#6e4d6b"];
const CHART_DARK = ["#8fb0d1", "#e0957a", "#7fc2a4", "#d9ae5f", "#c7a2c3"];

/* ---------- the generator ---------- */
export function buildTheme(input: BrandInput): { light: Palette; dark: Palette } {
  const brandIn = normaliseHex(input.brand) ?? DEFAULT_BRAND.brand;
  const highlightIn = normaliseHex(input.highlight) ?? DEFAULT_BRAND.highlight;
  const canvasIn = (input.canvas && normaliseHex(input.canvas)) || DEFAULT_BRAND.canvas;

  // Shared by both modes: the brand panel (navigation, lead panel) and what sits on it.
  const brand = ensureContrast(brandIn, "#ffffff", 9, "darken");
  const onBrand = ensureContrast(mix(canvasIn, "#ffffff", 0.5), brand, 9, "lighten");
  const onBrandMuted = ensureContrast(mix(onBrand, brand, 0.35), brand, 4.5, "lighten");
  const brandLine = mix(onBrand, brand, 0.82);
  const highlight = ensureContrast(highlightIn, brand, 4.5, "lighten");
  const onHighlight = ensureContrast(brand, highlight, 4.5, "darken");

  /* Light mode */
  const L: Palette = {};
  L["--cc-bg"] = ensureContrast(canvasIn, "#111111", 14, "lighten");
  L["--cc-surface"] = "#ffffff";
  L["--cc-surface-muted"] = mix(L["--cc-bg"], brand, 0.05);
  L["--cc-surface-raised"] = "#ffffff";
  const lightBacks = [L["--cc-bg"], L["--cc-surface"], L["--cc-surface-muted"]];
  L["--cc-text"] = ensureContrast(mix(brand, "#000000", 0.55), lightBacks, 12, "darken");
  L["--cc-text-muted"] = ensureContrast(mix(L["--cc-text"], L["--cc-bg"], 0.42), lightBacks, 4.5, "darken");
  L["--cc-text-accent"] = ensureContrast(brand, lightBacks, 4.5, "darken");
  L["--cc-action"] = highlight;
  L["--cc-on-action"] = onHighlight;
  L["--cc-action-hover"] = hoverOf(highlight, onHighlight);
  L["--cc-secondary"] = L["--cc-surface"];
  L["--cc-on-secondary"] = L["--cc-text"];
  L["--cc-accent-soft"] = mix(highlightIn, L["--cc-bg"], 0.72);
  L["--cc-on-accent-soft"] = ensureContrast(brand, L["--cc-accent-soft"], 4.5, "darken");
  L["--cc-nav-selected"] = highlight;
  L["--cc-on-nav-selected"] = onHighlight;
  L["--cc-border"] = mix(L["--cc-text"], L["--cc-bg"], 0.86);
  L["--cc-border-control"] = ensureContrast(mix(L["--cc-text"], L["--cc-bg"], 0.55), lightBacks, 3, "darken");
  L["--cc-focus"] = ensureContrast(brand, lightBacks, 3, "darken");
  Object.assign(L, prefixed(STATUS_LIGHT));
  for (const k of ["success", "warning", "danger", "info"]) L[`--cc-${k}`] = ensureContrast(L[`--cc-${k}`], lightBacks, 4.5, "darken");
  L["--cc-chart-1"] = L["--cc-text-accent"];
  CHART_LIGHT.forEach((c, i) => (L[`--cc-chart-${i + 2}`] = ensureContrast(c, lightBacks, 3, "darken")));
  L["--cc-chart-target"] = L["--cc-text"];
  L["--cc-elevation-1"] = "0 1px 2px rgb(0 0 0 / 0.05), 0 1px 3px rgb(0 0 0 / 0.07)";
  L["--cc-elevation-2"] = "0 4px 12px rgb(0 0 0 / 0.1)";
  L["--cc-elevation-3"] = "0 12px 32px rgb(0 0 0 / 0.16)";
  Object.assign(L, brandPanel(brand, onBrand, onBrandMuted, brandLine, highlight, onHighlight));

  /* Dark mode: brand-tinted near-black, highlight carries the action. */
  const D: Palette = {};
  D["--cc-bg"] = ensureContrast(mix(brand, "#000000", 0.7), "#ffffff", 16, "darken");
  D["--cc-surface"] = mix(D["--cc-bg"], "#ffffff", 0.05);
  D["--cc-surface-muted"] = mix(D["--cc-bg"], "#ffffff", 0.09);
  D["--cc-surface-raised"] = D["--cc-surface-muted"];
  const darkBacks = [D["--cc-bg"], D["--cc-surface"], D["--cc-surface-muted"]];
  D["--cc-text"] = ensureContrast(mix(canvasIn, "#ffffff", 0.3), darkBacks, 12, "lighten");
  D["--cc-text-muted"] = ensureContrast(mix(D["--cc-text"], D["--cc-bg"], 0.35), darkBacks, 4.5, "lighten");
  D["--cc-text-accent"] = ensureContrast(highlightIn, darkBacks, 4.5, "lighten");
  D["--cc-action"] = ensureContrast(highlightIn, D["--cc-bg"], 3, "lighten");
  D["--cc-on-action"] = ensureContrast(D["--cc-bg"], D["--cc-action"], 4.5, "darken");
  D["--cc-action-hover"] = hoverOf(D["--cc-action"], D["--cc-on-action"]);
  D["--cc-secondary"] = D["--cc-surface-muted"];
  D["--cc-on-secondary"] = D["--cc-text"];
  D["--cc-accent-soft"] = mix(highlightIn, D["--cc-surface"], 0.82);
  D["--cc-on-accent-soft"] = ensureContrast(D["--cc-text"], D["--cc-accent-soft"], 4.5, "lighten");
  D["--cc-nav-selected"] = highlight;
  D["--cc-on-nav-selected"] = onHighlight;
  D["--cc-border"] = mix(D["--cc-text"], D["--cc-bg"], 0.82);
  D["--cc-border-control"] = ensureContrast(mix(D["--cc-text"], D["--cc-bg"], 0.55), darkBacks, 3, "lighten");
  D["--cc-focus"] = ensureContrast(highlightIn, darkBacks, 3, "lighten");
  Object.assign(D, prefixed(STATUS_DARK));
  for (const k of ["success", "warning", "danger", "info"]) D[`--cc-${k}`] = ensureContrast(D[`--cc-${k}`], darkBacks, 4.5, "lighten");
  D["--cc-chart-1"] = D["--cc-text-accent"];
  CHART_DARK.forEach((c, i) => (D[`--cc-chart-${i + 2}`] = ensureContrast(c, darkBacks, 3, "lighten")));
  D["--cc-chart-target"] = D["--cc-text"];
  const ring = `0 0 0 1px ${D["--cc-border"]}`;
  D["--cc-elevation-1"] = ring;
  D["--cc-elevation-2"] = ring;
  D["--cc-elevation-3"] = ring;
  Object.assign(D, brandPanel(brand, onBrand, onBrandMuted, brandLine, highlight, onHighlight));

  return { light: L, dark: D };
}

/** Hover shade: moves away from the button's text colour, so the text stays readable on hover. */
function hoverOf(fill: string, text: string) {
  return mix(fill, luminance(text) < luminance(fill) ? "#ffffff" : "#000000", 0.16);
}

function brandPanel(brand: string, onBrand: string, onBrandMuted: string, line: string, highlight: string, onHighlight: string): Palette {
  return {
    "--cc-brand": brand,
    "--cc-on-brand": onBrand,
    "--cc-on-brand-muted": onBrandMuted,
    "--cc-brand-line": line,
    "--cc-highlight": highlight,
    "--cc-on-highlight": onHighlight,
  };
}
const prefixed = (o: Record<string, string>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [`--cc-${k}`, v]));

/** Text/background pairs every generated palette must pass (also used by the tests and the preview). */
export const CONTRAST_RULES: [string, string[], number][] = [
  ["--cc-text", ["--cc-bg", "--cc-surface", "--cc-surface-muted"], 4.5],
  ["--cc-text-muted", ["--cc-bg", "--cc-surface", "--cc-surface-muted"], 4.5],
  ["--cc-text-accent", ["--cc-bg", "--cc-surface"], 4.5],
  ["--cc-on-action", ["--cc-action", "--cc-action-hover"], 4.5],
  ["--cc-on-secondary", ["--cc-secondary"], 4.5],
  ["--cc-on-accent-soft", ["--cc-accent-soft"], 4.5],
  ["--cc-on-nav-selected", ["--cc-nav-selected"], 4.5],
  ["--cc-on-brand", ["--cc-brand"], 4.5],
  ["--cc-on-brand-muted", ["--cc-brand"], 4.5],
  ["--cc-highlight", ["--cc-brand"], 4.5],
  ["--cc-on-highlight", ["--cc-highlight"], 4.5],
  ["--cc-success", ["--cc-bg", "--cc-surface"], 4.5],
  ["--cc-warning", ["--cc-bg", "--cc-surface"], 4.5],
  ["--cc-danger", ["--cc-bg", "--cc-surface"], 4.5],
  ["--cc-info", ["--cc-bg", "--cc-surface"], 4.5],
  ["--cc-border-control", ["--cc-bg", "--cc-surface"], 3],
  ["--cc-focus", ["--cc-bg", "--cc-surface"], 3],
  ...[1, 2, 3, 4, 5, 6].map((n): [string, string[], number] => [`--cc-chart-${n}`, ["--cc-bg", "--cc-surface"], 3]),
];

/** Pairs that fall short (should always be empty). */
export function contrastProblems(p: Palette) {
  const out: string[] = [];
  for (const [fg, bgs, target] of CONTRAST_RULES)
    for (const bg of bgs) {
      const r = contrast(p[fg], p[bg]);
      if (r < target) out.push(`${fg} on ${bg}: ${r.toFixed(2)} < ${target}`);
    }
  return out;
}

/** CSS for one organisation: scoped to `.org-theme`, with dark mode for the device setting and the explicit choice. */
export function themeCss(input: BrandInput, scope = ".org-theme") {
  const { light, dark } = buildTheme(input);
  const block = (p: Palette) => Object.entries(p).map(([k, v]) => `${k}:${v}`).join(";");
  return (
    `${scope}{${block(light)}}` +
    `@media (prefers-color-scheme: dark){:root:not(.mode-light) ${scope}{${block(dark)}}}` +
    `:root.mode-dark ${scope}{${block(dark)}}`
  );
}
