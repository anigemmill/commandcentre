import "server-only";
import { z } from "zod";

/*
  Environment checks. Every setting the server reads is declared here, so a missing or
  wrong value fails at start-up with a clear message, not deep inside a request.
  Production is stricter: required settings must be present and must not be local values.
*/
const Schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  APP_URL: z.url().default("http://localhost:3000"),
  // Not used by any feature yet; required in production once one does. If set, it must not be local.
  DATABASE_URL: z.string().min(1).optional(),
  // Team preview: the shared passcode that opens the preview. Without it in production the preview stays locked.
  PREVIEW_PASSCODE: z.string().min(8, { error: "PREVIEW_PASSCODE must be at least 8 characters" }).optional(),
  // Strategy Assistant. Server-only; without it the assistant says it isn't connected.
  ANTHROPIC_API_KEY: z.string().min(1).optional(),
});

export type Env = z.infer<typeof Schema>;

export function parseEnv(input: Record<string, string | undefined>): Env {
  // On Vercel, default APP_URL to the project's production address.
  const source = { ...input };
  if (!source.APP_URL && source.VERCEL_PROJECT_PRODUCTION_URL) source.APP_URL = `https://${source.VERCEL_PROJECT_PRODUCTION_URL}`;
  for (const k of ["PREVIEW_PASSCODE", "ANTHROPIC_API_KEY", "DATABASE_URL"]) if (source[k] === "") delete source[k];

  const parsed = Schema.safeParse(source);
  if (!parsed.success) {
    const fields = parsed.error.issues.map((i) => `${i.path.join(".") || "(root)"}: ${i.message}`);
    throw new Error(`Invalid environment:\n  ${fields.join("\n  ")}`);
  }
  const env = parsed.data;
  if (env.NODE_ENV === "production") {
    const problems: string[] = [];
    if (!source.APP_URL) problems.push("APP_URL is required in production");
    else if (!env.APP_URL.startsWith("https://")) problems.push("APP_URL must use https in production");
    if (env.DATABASE_URL && /@(localhost|127\.0\.0\.1)[:/]/.test(env.DATABASE_URL)) problems.push("DATABASE_URL points at a local database");
    if (problems.length) throw new Error(`Invalid production environment:\n  ${problems.join("\n  ")}`);
  }
  return env;
}

let cached: Env | undefined;
export function env(): Env {
  return (cached ??= parseEnv(process.env));
}
