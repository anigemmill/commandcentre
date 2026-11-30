import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { LOGO_MAX_BYTES, processLogo, sniff } from "./logo";
import { assertKey } from "./storage";

const solid = (w: number, h: number, format: "png" | "jpeg" | "webp", colour = { r: 22, g: 51, b: 40, alpha: 1 }) =>
  sharp({ create: { width: w, height: h, channels: 4, background: colour } })[format]().toBuffer();

describe("logo upload checks", () => {
  it("accepts PNG, JPEG and WebP and always re-encodes to WebP within 512 px", async () => {
    for (const f of ["png", "jpeg", "webp"] as const) {
      const r = await processLogo(await solid(1200, 400, f));
      expect(r.ok, f).toBe(true);
      if (!r.ok) continue;
      expect(sniff(r.logo.bytes)).toBe("webp");
      expect(r.logo.width).toBe(512);
      expect(r.logo.height).toBe(171);
      expect(r.logo.sha256).toMatch(/^[0-9a-f]{64}$/);
    }
  });

  it("measures the visible colour, ignoring transparent pixels", async () => {
    const png = await sharp({ create: { width: 100, height: 100, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
      .composite([{ input: await solid(50, 50, "png", { r: 255, g: 255, b: 255, alpha: 1 }), left: 25, top: 25 }])
      .png()
      .toBuffer();
    const r = await processLogo(png);
    expect(r.ok && r.logo.meanHex).toBe("#ffffff");
  });

  it("knows whether a logo has transparent areas", async () => {
    const opaque = await processLogo(await solid(200, 100, "jpeg"));
    expect(opaque.ok && opaque.logo.transparent).toBe(false);
    const cutout = await sharp({ create: { width: 200, height: 100, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
      .composite([{ input: await solid(100, 50, "png"), left: 50, top: 25 }])
      .png()
      .toBuffer();
    const t = await processLogo(cutout);
    expect(t.ok && t.logo.transparent).toBe(true);
  });

  it("drops metadata from the stored file", async () => {
    const withExif = await sharp(await solid(200, 200, "jpeg")).withMetadata({ exif: { IFD0: { Copyright: "secret-gps-and-camera" } } }).jpeg().toBuffer();
    expect(withExif.toString("latin1")).toContain("secret-gps-and-camera");
    const r = await processLogo(withExif);
    expect(r.ok && r.logo.bytes.toString("latin1")).not.toContain("secret-gps-and-camera");
  });

  it("refuses SVG, files pretending to be images, and damaged images", async () => {
    const svg = Buffer.from('<?xml version="1.0"?><svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
    expect(await processLogo(svg)).toEqual({ ok: false, error: expect.stringMatching(/SVG/) });
    expect(await processLogo(Buffer.from("<html><script>alert(1)</script></html>"))).toEqual({ ok: false, error: expect.stringMatching(/isn't a PNG/) });
    const png = await solid(200, 200, "png");
    expect((await processLogo(png.subarray(0, 60))).ok).toBe(false); // truncated
    const fakeWebp = Buffer.concat([Buffer.from("RIFF0000WEBP"), Buffer.alloc(100)]);
    expect((await processLogo(fakeWebp)).ok).toBe(false);
  });

  it("refuses empty, oversized, tiny, huge and fully transparent images", async () => {
    expect(await processLogo(Buffer.alloc(0))).toEqual({ ok: false, error: "Choose a logo file." });
    expect((await processLogo(Buffer.alloc(LOGO_MAX_BYTES + 1, 1))).ok).toBe(false);
    expect(await processLogo(await solid(20, 20, "png"))).toEqual({ ok: false, error: expect.stringMatching(/too small/) });
    expect(await processLogo(await solid(6400, 40, "png"))).toEqual({ ok: false, error: expect.stringMatching(/too large/) });
    const clear = await sharp({ create: { width: 64, height: 64, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).png().toBuffer();
    expect(await processLogo(clear)).toEqual({ ok: false, error: expect.stringMatching(/transparent/) });
  });
});

describe("storage keys", () => {
  it("only allows simple generated keys", () => {
    expect(assertKey("orgs/0c0a0000-0000-4000-8000-000000000001/logo/ab12.webp")).toBeTruthy();
    for (const bad of ["../etc/passwd", "/abs/path", "a/../b", "A/B", "a b", "a//b", "", "a/"]) expect(() => assertKey(bad), bad).toThrow();
  });
});
