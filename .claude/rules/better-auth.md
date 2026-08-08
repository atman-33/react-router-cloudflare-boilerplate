---
paths:
  - "app/lib/auth/**"
  - "auth.ts"
  - "app/routes/api.auth.$/**"
---

# better-auth

## Two entry points, one config

`createBetterAuth(database, env)` in `app/lib/auth/auth.server.ts` is the single
definition of the auth configuration. It is called from two places:

- `getAuth(context)` — the Worker runtime, passing a Drizzle adapter over
  `context.get(dbContext)`.
- `auth.ts` — the CLI only, passing a Drizzle adapter over the local SQLite file
  so `@better-auth/cli` can introspect the schema.

Add providers, plugins, and options inside `createBetterAuth` so both paths stay
in sync. Changing it means re-running `npm run auth:db:generate` and generating
the resulting migration.

## Instance caching

`getAuth` caches on a `WeakMap` keyed by the Worker `env`. Do not replace this
with a module-level singleton: a Worker isolate is reused across requests and
can serve more than one environment, so a singleton hands the second one the
first one's secrets. `test/auth.test.ts` guards this.

## Configuration facts

- Email/password sign-in is **disabled**; GitHub and Google OAuth are the only
  providers. `test/auth.test.ts` pins that.
- The adapter is configured with `usePlural: false` and `provider: "sqlite"`.
- Secrets come from the Worker env (`BETTER_AUTH_SECRET`, `OAUTH_*`). In the CLI
  path they are read from `.dev.vars` by
  `scripts/generate-auth-schema.mjs`, and blanks are tolerated because schema
  generation does not need real credentials.

## Never

- Never install `@better-auth/cli` as a dependency. It bundles its own older
  better-auth, which conflicts with the installed version's types and carries
  unpatched advisories. Invoke it through `npx`, as the generate script does.
