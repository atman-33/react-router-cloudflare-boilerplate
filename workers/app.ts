import { drizzle } from "drizzle-orm/d1";
import { createRequestHandler, RouterContextProvider } from "react-router";
import { cloudflareContext, dbContext } from "../app/lib/context";
// biome-ignore lint/performance/noNamespaceImport: ignore
import * as schema from "../database/schema";

const requestHandler = createRequestHandler(
  () => import("virtual:react-router/server-build"),
  import.meta.env.MODE
);

export default {
  // biome-ignore lint/suspicious/useAwait: ignore
  async fetch(request, env, ctx) {
    const context = new RouterContextProvider();
    context.set(cloudflareContext, { ctx, env });
    context.set(dbContext, drizzle(env.DB, { schema }));

    return requestHandler(request, context);
  },
} satisfies ExportedHandler<Env>;
