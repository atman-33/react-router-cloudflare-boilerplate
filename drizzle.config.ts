import type { Config } from "drizzle-kit";

/**
 * Reads a required environment variable, failing loudly when it is missing.
 * Drizzle Kit otherwise reports an opaque HTTP error when a credential is
 * undefined, which is hard to trace back to a missing `.env` entry.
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
    accountId: requireEnv("CLOUDFLARE_ACCOUNT_ID"),
    databaseId: requireEnv("CLOUDFLARE_D1_ID"),
    token: requireEnv("CLOUDFLARE_TOKEN"),
  },
  dialect: "sqlite",
  driver: "d1-http",
  out: "./drizzle",
  schema: "./database/schema.ts",
} satisfies Config;
