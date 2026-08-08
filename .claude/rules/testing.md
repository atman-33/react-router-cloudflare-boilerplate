---
paths:
  - "test/**"
  - "vitest.config.ts"
  - "**/*.test.ts"
  - "**/*.test.tsx"
---

# Tests

Tests run inside workerd via `@cloudflare/vitest-pool-workers`, not in Node.
That means the Cloudflare bindings from `wrangler.jsonc` are real:

```ts
import { env } from "cloudflare:test";

const db = drizzle(env.DB, { schema });
```

`test/setup.ts` applies every migration in `drizzle/` to the test database
before the suite runs, so tests exercise the committed migrations rather than a
fixture schema. A schema change that lacks a migration will fail here.

## Conventions

- Tests live in `test/`, one file per area (`database`, `auth`, `sitemap`,
  `form-validation`).
- `singleWorker: true` means all files share one database. Clean up rows you
  insert (`beforeEach` with a delete) instead of assuming an empty table.
- Import test globals explicitly from `vitest`; do not rely on ambient globals.
- Extra bindings injected by `vitest.config.ts` must be declared in
  `test/env.d.ts` on `ProvidedEnv`.

## What is worth testing here

Prefer tests that catch the failure modes this stack actually has: schema and
migrations disagreeing, per-isolate caching leaking across environments, a
loader's headers, and validation schemas. A test that only re-states the
implementation is not worth its runtime.
