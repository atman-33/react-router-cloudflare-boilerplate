// This file is *ONLY* used by the CLI!
// Run `auth:db:generate` to regenerate the drizzle auth schema in
// ./database/auth-schema.ts whenever the better-auth config changes.

import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { drizzle } from "drizzle-orm/better-sqlite3";

import type { AuthEnv } from "./app/lib/auth/auth.server";
import { createBetterAuth } from "./app/lib/auth/auth.server";
import { schema } from "./database/schema";

// Populated by scripts/generate-auth-schema.mjs, which points this at the
// local D1 file Miniflare keeps under .wrangler.
const db = drizzle({ connection: { source: process.env.LOCAL_DB_PATH } });
const database = drizzleAdapter(db, {
  provider: "sqlite",
  schema,
  usePlural: false,
});

// The CLI only introspects the schema, so placeholder credentials are enough
// and a missing .dev.vars entry should not stop schema generation.
const env: AuthEnv = {
  BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET ?? "",
  OAUTH_GITHUB_CLIENT_ID: process.env.OAUTH_GITHUB_CLIENT_ID ?? "",
  OAUTH_GITHUB_CLIENT_SECRET: process.env.OAUTH_GITHUB_CLIENT_SECRET ?? "",
  OAUTH_GOOGLE_CLIENT_ID: process.env.OAUTH_GOOGLE_CLIENT_ID ?? "",
  OAUTH_GOOGLE_CLIENT_SECRET: process.env.OAUTH_GOOGLE_CLIENT_SECRET ?? "",
};

export const auth = createBetterAuth(database, env);
