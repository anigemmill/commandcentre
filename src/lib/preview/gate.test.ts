import { describe, expect, it } from "vitest";
import { gateMode, hasValidPreviewCookie, previewToken, safeEqual } from "./gate";

describe("preview gate", () => {
  it("is open in development without a passcode and locked in production without one", () => {
    expect(gateMode(undefined, "development")).toBe("open");
    expect(gateMode(undefined, "production")).toBe("locked");
    expect(gateMode("short", "production")).toBe("locked");
    expect(gateMode("team-passcode-1", "production")).toBe("passcode");
  });

  it("accepts the cookie made from the passcode and rejects anything else", async () => {
    const token = await previewToken("team-passcode-1");
    expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(await hasValidPreviewCookie(token, "team-passcode-1")).toBe(true);
    expect(await hasValidPreviewCookie(token, "a-different-passcode")).toBe(false);
    expect(await hasValidPreviewCookie(undefined, "team-passcode-1")).toBe(false);
    expect(await hasValidPreviewCookie("team-passcode-1", "team-passcode-1")).toBe(false);
  });

  it("compares strings exactly", () => {
    expect(safeEqual("abc", "abc")).toBe(true);
    expect(safeEqual("abc", "abd")).toBe(false);
    expect(safeEqual("abc", "abcd")).toBe(false);
  });
});
