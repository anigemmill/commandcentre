import "server-only";
import { createHash } from "node:crypto";
import sharp from "sharp";

/*
  Logo uploads. Defence in depth, because the file comes from a person:
  - size limit before anything is decoded (2 MB);
  - type decided by the file's own first bytes (PNG, JPEG or WebP), never its name or declared type;
    SVG is refused (it can carry scripts);
  - decoded with a pixel limit (no decompression bombs) and dimensions checked;
  - always re-encoded to a fresh WebP at most 512 px: metadata, hidden payloads and anything that
    isn't pixels are dropped, and only the re-encoded file is ever stored or served.
  Also measures the logo's average visible colour and whether it has transparent areas, so the brand
  page can warn when a transparent logo may be hard to see on the page colour. Logos are always shown
  as uploaded: no colour block is ever added behind them.
*/
export const LOGO_MAX_BYTES = 2 * 1024 * 1024;
export const LOGO_MIN_PX = 32;
export const LOGO_MAX_PX = 6000;
export const LOGO_OUTPUT_PX = 512;

export type ProcessedLogo = { bytes: Buffer; width: number; height: number; sha256: string; meanHex: string; transparent: boolean };
export type LogoResult = { ok: true; logo: ProcessedLogo } | { ok: false; error: string };

export function sniff(b: Buffer): "png" | "jpeg" | "webp" | "svg" | null {
  if (b.length >= 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpeg";
  if (b.length >= 12 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") return "webp";
  if (/^\s*(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*<svg[\s>]/i.test(b.subarray(0, 1024).toString("utf8"))) return "svg";
  return null;
}

export async function processLogo(input: Buffer): Promise<LogoResult> {
  if (input.length === 0) return { ok: false, error: "Choose a logo file." };
  if (input.length > LOGO_MAX_BYTES) return { ok: false, error: "That file is over 2 MB. Use a smaller PNG, JPEG or WebP." };
  const kind = sniff(input);
  if (kind === "svg") return { ok: false, error: "SVG logos aren't supported yet. Export a PNG (transparent background works best)." };
  if (!kind) return { ok: false, error: "That isn't a PNG, JPEG or WebP image." };
  try {
    const image = sharp(input, { limitInputPixels: LOGO_MAX_PX * LOGO_MAX_PX, failOn: "error", animated: false });
    const meta = await image.metadata();
    const w = meta.autoOrient?.width ?? meta.width ?? 0;
    const h = meta.autoOrient?.height ?? meta.height ?? 0;
    if (meta.format !== kind) return { ok: false, error: "That image file looks damaged." };
    if (w < LOGO_MIN_PX || h < LOGO_MIN_PX) return { ok: false, error: `The logo is too small (${w}×${h}). Use at least ${LOGO_MIN_PX} pixels on each side.` };
    if (w > LOGO_MAX_PX || h > LOGO_MAX_PX) return { ok: false, error: `The logo is too large (${w}×${h}). Keep it under ${LOGO_MAX_PX} pixels on each side.` };

    const resized = image.rotate().resize({ width: LOGO_OUTPUT_PX, height: LOGO_OUTPUT_PX, fit: "inside", withoutEnlargement: true });
    const bytes = await resized.clone().webp({ quality: 90, alphaQuality: 100, effort: 4 }).toBuffer();
    const out = await sharp(bytes).metadata();
    const { data } = await sharp(bytes).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    let r = 0, g = 0, b = 0, n = 0, clear = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 250) clear++;
      if (data[i + 3] < 128) continue; // only visible pixels
      r += data[i]; g += data[i + 1]; b += data[i + 2]; n++;
    }
    if (n === 0) return { ok: false, error: "That logo is completely transparent." };
    const meanHex = "#" + [r, g, b].map((v) => Math.round(v / n).toString(16).padStart(2, "0")).join("");
    const transparent = clear / (data.length / 4) > 0.01; // more than 1% see-through
    return { ok: true, logo: { bytes, width: out.width ?? 0, height: out.height ?? 0, sha256: createHash("sha256").update(bytes).digest("hex"), meanHex, transparent } };
  } catch {
    return { ok: false, error: "That image couldn't be read. Try exporting it again as PNG." };
  }
}
