import type { BetterAuthOptions } from "better-auth";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import type { RouterContextProvider } from "react-router";
import { schema } from "../../../database/schema";
import { cloudflareContext, dbContext } from "../context";

/**
 * The subset of the Worker environment better-auth needs. Declared explicitly
 * so the CLI entry point (auth.ts), which reads these from process.env rather
 * than from a Worker binding, can satisfy the same contract.
 */
export interface AuthEnv {
  BETTER_AUTH_SECRET: string;
  OAUTH_GITHUB_CLIENT_ID: string;
  OAUTH_GITHUB_CLIENT_SECRET: string;
  OAUTH_GOOGLE_CLIENT_ID: string;
  OAUTH_GOOGLE_CLIENT_SECRET: string;
}

export function createBetterAuth(
  database: BetterAuthOptions["database"],
  env: AuthEnv
) {
  return betterAuth({
    database,
    emailAndPassword: {
      enabled: false,
    },
    secret: env.BETTER_AUTH_SECRET,
    socialProviders: {
      github: {
        clientId: env.OAUTH_GITHUB_CLIENT_ID,
        clientSecret: env.OAUTH_GITHUB_CLIENT_SECRET,
      },
      google: {
        clientId: env.OAUTH_GOOGLE_CLIENT_ID,
        clientSecret: env.OAUTH_GOOGLE_CLIENT_SECRET,
      },
    },
  });
}

export type Auth = ReturnType<typeof createBetterAuth>;

/**
 * Cache keyed by the Worker `env` object rather than a module-level singleton.
 *
 * A Worker isolate can be reused across requests, and a plain module-scoped
 * instance would pin the first request's bindings and secrets for the lifetime
 * of that isolate. Keying on `env` keeps the instance reuse (building a
 * better-auth instance per request is wasteful) while guaranteeing that a
 * different environment never sees another environment's instance. The map is
 * weak so entries disappear with the isolate.
 */
const authInstances = new WeakMap<Env, Auth>();

export function getAuth(context: Readonly<RouterContextProvider>): Auth {
  const { env } = context.get(cloudflareContext);
  const cached = authInstances.get(env);

  if (cached) {
    return cached;
  }

  const auth = createBetterAuth(
    // The request context already carries a Drizzle client bound to D1
    // (see workers/app.ts), so better-auth reads through the same schema
    // definitions as the rest of the app.
    drizzleAdapter(context.get(dbContext), {
      provider: "sqlite",
      schema,
      usePlural: false,
    }),
    env
  );

  authInstances.set(env, auth);

  return auth;
}
