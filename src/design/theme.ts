/*
  Theme engine: one structure, a palette per business (decisions 2026-11-29 and 2026-11-30).

  The structure follows the Outside In brand guidelines (docs/brand/outside-in-guidelines.md); each
  business supplies its own colours for the same roles:
  - brand:     the feature band colour (Outside In: maroon). The one band per screen, e.g. Today's
               greeting.
  - highlight: type and key figures on the band (Outside In: pink), soft tags.
  - action:    buttons, the selected navigation item, links and bracket numbers (Outside In: orange).
               Optional: defaults to the highlight.
  - canvas:    page background (Outside In: off-white). Optional.
  - ink:       body text and hairlines (Outside In: brown). Optional: derived from the brand.
  - soft:      calm surfaces: forms, cards, quiet sections (Outside In: pale blue). Optional.

  Every derived colour is pushed lighter or darker until it meets the contrast it needs (WCAG 2.2 AA:
  4.5:1 text, 3:1 controls and focus), so no brand can produce an unreadable screen. Where a brand's own
  colour falls short (Outside In's orange with cream text is 4.0:1), the nearest passing shade is used.
  Status colours (success, warning, danger, info) are fixed for every business. Pure functions, no DOM:
  used by the server (per-request CSS), the brand settings preview (browser) and the tests.
*/

export type BrandInput = {
  brand: string;
  highlight: string;
  action?: string | null;
  canvas?: string | null;
  ink?: string | null;
  soft?: string | null;
};
export type Palette = Record<string, string>; // --cc-* name → value

/** Outside In, Terracotta Rose (brand guidelines v1.0, Nov 2026). */
export const DEFAULT_BRAND = {
  brand: "#6d0101",
  highlight: "#f9b8cd",
  action: "#e0421e",
  canvas: "#f4efe8",
  ink: "#3b1e19",
  soft: "#d7e6f2",
} as const;
/**
  Te Puia Group's palette for the team demo (owner, 13 Dec 2026: forest green, ivory and sage, light by
  default; matches the earlier prototype's look). Applied per organisation through themeCss, so the
  platform default above is unchanged.
*/
export const TE_PUIA_DEMO_BRAND = {
  brand: "#2b3b2c",
  highlight: "#dfe7d6",
  action: "#2b3b2c",
  canvas: "#fcfbf8",
  ink: "#1f2620",
  soft: "#f3f1ec",
} as const;
/** The OI mark's approved colours (guidelines §02): Outside In's own, whatever the business's palette. */
const MARK = { orange: "#e0421e", brown: "#3b1e19", offWhite: "#f4efe8" };
const isDefault = (i: BrandInput) => BRAND_FIELDS.every((k) => (normaliseHex(i[k]) ?? null) === (DEFAULT_BRAND[k] ?? null));
/** The mark sits on the navigation (the calm colour) and on the page: it must read on both. */
function markColour(input: BrandInput, backs: string[]) {
  const reads = (c: string) => backs.every((b) => contrast(c, b) >= 3);
  if (isDefault(input) && reads(MARK.orange)) return MARK.orange;
  if (reads(MARK.brown)) return MARK.brown;
  return reads(MARK.offWhite) ? MARK.offWhite : contrast(MARK.brown, backs[0]) >= contrast(MARK.offWhite, backs[0]) ? MARK.brown : MARK.offWhite;
}

export const BRAND_FIELDS = ["brand", "highlight", "action", "canvas", "ink", "soft"] as const;

const HEX = /^#[0-9a-f]{6}$/i;
export const isHex = (v: unknown): v is string => typeof v === "string" && HEX.test(v);
export function normaliseHex(v: string | null | undefined): string | null {
  if (typeof v !== "string") return null;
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
  return order.map((e) => [e, Math.min(...list.map((b) => contrast(e, b)))] as const).sort((a, b) => b[1] - a[1])[0][0];
}

/** A fill and the text on it, keeping the fill if any candidate text colour already passes. */
function fillWithText(fill: string, texts: string[], target = 4.5) {
  for (const t of texts) if (contrast(fill, t) >= target) return { fill, text: t };
  const t = texts[0];
  return { fill: ensureContrast(fill, t, target, luminance(t) > luminance(fill) ? "darken" : "lighten"), text: t };
}

/** Hover shade: moves away from the text colour, so the text stays readable on hover. */
function hoverOf(fill: string, text: string) {
  return mix(fill, luminance(text) < luminance(fill) ? "#ffffff" : "#000000", 0.14);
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
  const actionIn = normaliseHex(input.action) ?? highlightIn;
  const canvasIn = normaliseHex(input.canvas) ?? DEFAULT_BRAND.canvas;
  const inkIn = normaliseHex(input.ink);
  const softIn = normaliseHex(input.soft);

  // The feature band (both modes): brand colour, cream text, highlight type.
  const brand = ensureContrast(brandIn, "#ffffff", 7, "darken");
  const cream = ensureContrast(mix(canvasIn, "#ffffff", 0.6), brand, 7, "lighten");
  const onBrandMuted = ensureContrast(mix(cream, brand, 0.3), brand, 4.5, "lighten");
  const brandLine = mix(cream, brand, 0.75);
  const highlight = ensureContrast(highlightIn, brand, 4.5, "lighten");
  const onHighlight = ensureContrast(brand, highlight, 4.5, "darken");

  /* Light mode */
  const L: Palette = {};
  L["--cc-bg"] = ensureContrast(canvasIn, "#111111", 12, "lighten");
  L["--cc-surface"] = mix(L["--cc-bg"], "#ffffff", 0.55);
  L["--cc-surface-raised"] = L["--cc-surface"];
  L["--cc-surface-muted"] = softIn ? ensureContrast(softIn, "#111111", 10, "lighten") : mix(L["--cc-bg"], brand, 0.06);
  const backs = [L["--cc-bg"], L["--cc-surface"], L["--cc-surface-muted"]];
  L["--cc-text"] = ensureContrast(inkIn ?? mix(brand, "#000000", 0.5), backs, 7, "darken");
  L["--cc-text-muted"] = ensureContrast(mix(L["--cc-text"], L["--cc-bg"], 0.4), backs, 4.5, "darken");
  L["--cc-text-accent"] = ensureContrast(actionIn, backs, 4.5, "darken");
  const action = fillWithText(actionIn, [cream, L["--cc-text"]]); // brand text colours only; else the fill moves
  L["--cc-action"] = action.fill;
  L["--cc-on-action"] = action.text;
  L["--cc-action-hover"] = hoverOf(action.fill, action.text);
  L["--cc-secondary"] = "transparent";
  L["--cc-on-secondary"] = L["--cc-text"];
  L["--cc-accent-soft"] = mix(highlightIn, L["--cc-bg"], 0.45);
  L["--cc-on-accent-soft"] = ensureContrast(L["--cc-text"], L["--cc-accent-soft"], 4.5, "darken");
  L["--cc-nav-selected"] = action.fill;
  L["--cc-on-nav-selected"] = action.text;
  L["--cc-border"] = mix(L["--cc-text"], L["--cc-bg"], 0.78);
  L["--cc-border-strong"] = ensureContrast(L["--cc-text"], backs, 3, "darken");
  L["--cc-border-control"] = ensureContrast(mix(L["--cc-text"], L["--cc-bg"], 0.45), backs, 3, "darken");
  L["--cc-focus"] = ensureContrast(action.fill, backs, 3, "darken");
  Object.assign(L, prefixed(STATUS_LIGHT));
  for (const k of ["success", "warning", "danger", "info"]) L[`--cc-${k}`] = ensureContrast(L[`--cc-${k}`], backs, 4.5, "darken"); // incl. soft surfaces
  L["--cc-chart-1"] = L["--cc-text-accent"];
  CHART_LIGHT.forEach((c, i) => (L[`--cc-chart-${i + 2}`] = ensureContrast(c, backs, 3, "darken")));
  L["--cc-chart-target"] = L["--cc-text"];
  // Guidelines: hairlines, not shadows.
  L["--cc-elevation-1"] = "none";
  L["--cc-elevation-2"] = "0 8px 24px rgb(0 0 0 / 0.08)";
  L["--cc-elevation-3"] = "0 16px 40px rgb(0 0 0 / 0.14)";
  Object.assign(L, band(brand, cream, onBrandMuted, brandLine, highlight, onHighlight));
  L["--cc-mark"] = markColour(input, [L["--cc-bg"], L["--cc-surface-muted"]]);

  /* Dark mode: brand-tinted near-black; the action colour carries emphasis. */
  const D: Palette = {};
  D["--cc-bg"] = ensureContrast(mix(brand, "#000000", 0.78), "#ffffff", 16, "darken");
  D["--cc-surface"] = mix(D["--cc-bg"], "#ffffff", 0.05);
  D["--cc-surface-raised"] = mix(D["--cc-bg"], "#ffffff", 0.09);
  D["--cc-surface-muted"] = mix(D["--cc-bg"], softIn ?? "#ffffff", 0.1);
  const darkBacks = [D["--cc-bg"], D["--cc-surface"], D["--cc-surface-muted"]];
  D["--cc-text"] = ensureContrast(mix(canvasIn, "#ffffff", 0.3), darkBacks, 12, "lighten");
  D["--cc-text-muted"] = ensureContrast(mix(D["--cc-text"], D["--cc-bg"], 0.35), darkBacks, 4.5, "lighten");
  D["--cc-text-accent"] = ensureContrast(actionIn, darkBacks, 4.5, "lighten");
  const dAction = fillWithText(ensureContrast(actionIn, D["--cc-bg"], 3, "lighten"), [D["--cc-bg"], "#000000", cream]);
  D["--cc-action"] = dAction.fill;
  D["--cc-on-action"] = dAction.text;
  D["--cc-action-hover"] = hoverOf(dAction.fill, dAction.text);
  D["--cc-secondary"] = "transparent";
  D["--cc-on-secondary"] = D["--cc-text"];
  D["--cc-accent-soft"] = mix(highlightIn, D["--cc-surface"], 0.82);
  D["--cc-on-accent-soft"] = ensureContrast(D["--cc-text"], D["--cc-accent-soft"], 4.5, "lighten");
  D["--cc-nav-selected"] = dAction.fill;
  D["--cc-on-nav-selected"] = dAction.text;
  D["--cc-border"] = mix(D["--cc-text"], D["--cc-bg"], 0.8);
  D["--cc-border-strong"] = ensureContrast(D["--cc-text"], darkBacks, 3, "lighten");
  D["--cc-border-control"] = ensureContrast(mix(D["--cc-text"], D["--cc-bg"], 0.55), darkBacks, 3, "lighten");
  D["--cc-focus"] = ensureContrast(actionIn, darkBacks, 3, "lighten");
  Object.assign(D, prefixed(STATUS_DARK));
  for (const k of ["success", "warning", "danger", "info"]) D[`--cc-${k}`] = ensureContrast(D[`--cc-${k}`], darkBacks, 4.5, "lighten");
  D["--cc-chart-1"] = D["--cc-text-accent"];
  CHART_DARK.forEach((c, i) => (D[`--cc-chart-${i + 2}`] = ensureContrast(c, darkBacks, 3, "lighten")));
  D["--cc-chart-target"] = D["--cc-text"];
  const ring = `0 0 0 1px ${D["--cc-border"]}`;
  D["--cc-elevation-1"] = "none";
  D["--cc-elevation-2"] = ring;
  D["--cc-elevation-3"] = ring;
  Object.assign(D, band(brand, cream, onBrandMuted, brandLine, highlight, onHighlight));
  D["--cc-mark"] = markColour({ ...input, canvas: "#000000" }, [D["--cc-bg"], D["--cc-surface-muted"]]);

  return { light: L, dark: D };
}

function band(brand: string, onBrand: string, onBrandMuted: string, line: string, highlight: string, onHighlight: string): Palette {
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
  ["--cc-text-accent", ["--cc-bg", "--cc-surface", "--cc-surface-muted"], 4.5],
  ["--cc-on-action", ["--cc-action", "--cc-action-hover"], 4.5],
  ["--cc-on-accent-soft", ["--cc-accent-soft"], 4.5],
  ["--cc-on-nav-selected", ["--cc-nav-selected"], 4.5],
  ["--cc-on-brand", ["--cc-brand"], 4.5],
  ["--cc-on-brand-muted", ["--cc-brand"], 4.5],
  ["--cc-highlight", ["--cc-brand"], 4.5],
  ["--cc-on-highlight", ["--cc-highlight"], 4.5],
  ["--cc-success", ["--cc-bg", "--cc-surface", "--cc-surface-muted"], 4.5],
  ["--cc-warning", ["--cc-bg", "--cc-surface", "--cc-surface-muted"], 4.5],
  ["--cc-danger", ["--cc-bg", "--cc-surface", "--cc-surface-muted"], 4.5],
  ["--cc-info", ["--cc-bg", "--cc-surface", "--cc-surface-muted"], 4.5],
  ["--cc-border-control", ["--cc-bg", "--cc-surface"], 3],
  ["--cc-border-strong", ["--cc-bg", "--cc-surface"], 3],
  ["--cc-focus", ["--cc-bg", "--cc-surface"], 3],
  ["--cc-mark", ["--cc-surface-muted"], 3],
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
