import type { Config } from "drizzle-kit";

/**
 * Reads a required environment variable, failing loudly when it is missing.
 * Drizzle Kit otherwise reports an opaque HTTP error when a credential is
 * undefined, which is hard to trace back to a missing `.env` entry.
 *
 * These are defined as getters so that `drizzle-kit generate`, which only
 * reads the schema, keeps working without any Cloudflare credentials. Only
 * the commands that actually talk to D1 (`migrate`, `push`, `studio`) read
 * `dbCredentials` and therefore require them.
 */
function requireEnv(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(
      `Missing required environment variable "${name}". Copy .env.example to .env and fill it in.`
    );
  }

  return value;
}

export default {
  dbCredentials: {
    get accountId() {
      return requireEnv("CLOUDFLARE_ACCOUNT_ID");
    },
    get databaseId() {
      return requireEnv("CLOUDFLARE_D1_ID");
    },
    get token() {
      return requireEnv("CLOUDFLARE_TOKEN");
    },
  },
  dialect: "sqlite",
  driver: "d1-http",
  out: "./drizzle",
  schema: "./database/schema.ts",
} satisfies Config;
