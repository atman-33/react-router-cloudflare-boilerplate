import { env } from "cloudflare:test";
import { drizzle } from "drizzle-orm/d1";
import { RouterContextProvider } from "react-router";
import { describe, expect, it } from "vitest";
import { getAuth } from "../app/lib/auth/auth.server";
import { cloudflareContext, dbContext } from "../app/lib/context";
import { schema } from "../database/schema";

function makeContext(workerEnv: Env): RouterContextProvider {
  const context = new RouterContextProvider();
  context.set(cloudflareContext, {
    ctx: {} as ExecutionContext,
    env: workerEnv,
  });
  context.set(dbContext, drizzle(workerEnv.DB, { schema }));
  return context;
}

describe("getAuth", () => {
  it("reuses one instance per environment", () => {
    const ctx = makeContext(env);

    expect(getAuth(ctx)).toBe(getAuth(makeContext(env)));
  });

  it("does not share an instance across environments", () => {
    // A Worker isolate can serve more than one environment over its lifetime.
    // A module-level singleton would hand the second one the first one's
    // bindings and secrets, so this guards the WeakMap in auth.server.ts.
    const other = { ...env, BETTER_AUTH_SECRET: "a-different-secret" } as Env;

    expect(getAuth(makeContext(env))).not.toBe(getAuth(makeContext(other)));
  });

  it("reports no session for an unauthenticated request", async () => {
    const auth = getAuth(makeContext(env));

    const session = await auth.api.getSession({ headers: new Headers() });

    expect(session).toBeNull();
  });

  it("rejects sign-in with email and password", async () => {
    // emailAndPassword is disabled in the better-auth config; only the OAuth
    // providers are wired up. This pins that decision.
    const auth = getAuth(makeContext(env));

    const response = await auth.handler(
      new Request("http://localhost/api/auth/sign-in/email", {
        body: JSON.stringify({
          email: "ada@example.com",
          password: "hunter2hunter2",
        }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      })
    );

    expect(response.ok).toBe(false);
  });
});
