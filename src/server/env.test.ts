import { describe, expect, it } from "vitest";
import { parseEnv } from "./env";

describe("parseEnv", () => {
  it("accepts an empty development environment with defaults", () => {
    const env = parseEnv({ NODE_ENV: "development" });
    expect(env.APP_URL).toBe("http://localhost:3000");
    expect(env.DATABASE_URL).toBeUndefined();
    expect(env.PREVIEW_PASSCODE).toBeUndefined();
  });

  it("rejects a malformed URL", () => {
    expect(() => parseEnv({ APP_URL: "not a url" })).toThrow(/APP_URL/);
  });

  it("requires APP_URL in production", () => {
    expect(() => parseEnv({ NODE_ENV: "production" })).toThrow(/APP_URL is required/);
  });

  it("uses Vercel's production address when APP_URL is not set", () => {
    expect(parseEnv({ NODE_ENV: "production", VERCEL_PROJECT_PRODUCTION_URL: "cc.example.vercel.app" }).APP_URL).toBe("https://cc.example.vercel.app");
  });

  it("refuses http and local databases in production", () => {
    expect(() =>
      parseEnv({ NODE_ENV: "production", APP_URL: "http://example.com", DATABASE_URL: "postgres://u@localhost:5432/db" }),
    ).toThrow(/https[\s\S]*local database/);
  });

  it("rejects a short preview passcode and treats empty values as unset", () => {
    expect(() => parseEnv({ PREVIEW_PASSCODE: "short" })).toThrow(/at least 8/);
    expect(parseEnv({ PREVIEW_PASSCODE: "", ANTHROPIC_API_KEY: "" }).ANTHROPIC_API_KEY).toBeUndefined();
  });

  it("accepts a complete production environment", () => {
    const env = parseEnv({ NODE_ENV: "production", APP_URL: "https://app.example.com", PREVIEW_PASSCODE: "a-team-passcode", ANTHROPIC_API_KEY: "sk-ant-test" });
    expect(env.APP_URL).toBe("https://app.example.com");
  });
});
