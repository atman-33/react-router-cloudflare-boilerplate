import type { DrizzleD1Database } from "drizzle-orm/d1";
import { createContext } from "react-router";
import type { schema } from "../../database/schema";

/**
 * Request-scoped context keys for the values the Worker entry point
 * (workers/app.ts) hands to React Router. v8 requires the load context to be
 * a `RouterContextProvider`, so the old `AppLoadContext` interface is gone;
 * loaders and actions read these keys with `context.get(...)` instead.
 */

/** Cloudflare Worker bindings and execution context for the current request. */
export const cloudflareContext = createContext<{
  ctx: ExecutionContext;
  env: Env;
}>();

/** Drizzle client bound to D1 for the current request. */
export const dbContext = createContext<DrizzleD1Database<typeof schema>>();
