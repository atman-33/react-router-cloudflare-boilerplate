# 📦 Changelog

This is a template repository, so its version stays in the `0.0.x` range on
purpose — see [Versioning](README.md#versioning). Projects generated from it
start their own numbering from scratch.

## v0.0.1 2026-08-09

### Breaking

- **Versioning reset.** The template used to be numbered `1.0.x`, which leaked
  into every project generated from it. Numbering restarts at `0.0.1` and only
  the patch component moves from here on. The former tags were deleted; their
  commits remain reachable as `a734ee4` (`v1.0.0`) and `b81455c` (`v1.0.1`).

- **better-auth 1.6 reinterprets the auth timestamp columns.** They are now read
  as `timestamp_ms` where 1.3 used `timestamp`. Both are INTEGER at the SQL
  level, so no migration can detect or fix this: rows written before the upgrade
  hold seconds and will be read as milliseconds. New projects are unaffected;
  existing deployments must convert the values themselves.
- `wrangler.jsonc` now ships placeholder `database_name` / `database_id`. The
  repository previously contained a real database id, so every clone pointed at
  the same D1 instance. Replace them before deploying — local development works
  as-is.

### Added

- Test suite running inside workerd via `@cloudflare/vitest-pool-workers`,
  against the real D1 binding with migrations applied from `drizzle/`. Covers
  the database round-trip, auth instance scoping and session handling, the
  sitemap loader, and Conform + Zod 4 validation.
- `CLAUDE.md` and `.claude/rules/` (Workers, Drizzle/D1, better-auth, routes,
  testing) for AI-assisted development.
- `.gitattributes` normalizing line endings — cloning on Windows used to rewrite
  every file.
- Worker observability in `wrangler.jsonc`, so production errors reach the
  dashboard.
- `test:watch` script; `test` now runs once and exits.

### Changed

- Dependencies updated across the board: React Router 7.18, React 19.2,
  better-auth 1.6, Drizzle ORM 0.45 / Kit 0.31, Zod 4, Vite 8, Vitest 4,
  Tailwind 4.3, Biome 2.5 with Ultracite 7, lucide-react 1.x, react-call 2,
  Wrangler 4.120. `npm audit` reports no vulnerabilities.
- better-auth now talks to D1 through Drizzle only. The Kysely runtime path
  (`kysely`, `kysely-d1`, `CamelCasePlugin`) is gone, so the schema is defined
  once instead of twice.
- The better-auth instance is cached per Worker environment rather than in a
  module-level singleton, which previously pinned the first request's bindings
  for the lifetime of the isolate.
- `auth:db:generate` is a Node script and runs on Windows. The previous shell
  one-liner required a POSIX shell and could pick Miniflare's `metadata.sqlite`
  instead of the database.
- CI: `checkout@v5`, `setup-node@v5` on Node 22 with npm caching, concurrency
  cancellation, and a check that the tree is clean after `npm run check`.
- `postinstall` no longer runs `wrangler types`, so a fresh `npm install` does
  not depend on a working Wrangler setup.
- Dropped `vite-tsconfig-paths` (Vite 8 resolves `paths` natively) and
  `dotenv-cli` usage in the auth script.
- Build and test are substantially faster: build 8.5s → 2.6s, test run
  5.0s → 0.7s, SSR bundle 2392 kB → 1626 kB.

### Removed

- The four `_.demo.*` routes, unreachable from any navigation. Their subject
  matter is covered by the README and the test suite.
- `ad-scripts.tsx` (ad tags carried over from a personal site) and the unused
  `star-rating.tsx`.

### Fixed

- Migration `0002` reconciles the foreign keys with the schema: `auth-schema.ts`
  declared `onDelete: "cascade"` while migration `0001` still carried
  `ON DELETE no action`.
- `generateSitemapXml` did not escape URLs, so any `&` in a query string
  produced a document no XML parser accepts.
- The Conform input, switch and textarea components interpolated
  `!!errors && "border-red-500"` into `className`, writing the literal string
  `"false"` when a field had no errors.
- Sitemap generators run concurrently via `Promise.allSettled`; one failing
  generator no longer discards the results of those after it.
- `drizzle.config.ts` names the missing environment variable instead of passing
  `undefined` into Drizzle Kit.
- `drizzle-orm` is a runtime dependency again.

## Pre-0.0.1 2025-09-28 (formerly tagged v1.0.0 / v1.0.1)

Kept for the record. These entries were released under the old `1.0.x`
numbering, whose tags no longer exist.

### Added

- add meta
- add cursor pointer style to button
- misc improvements
- add sample pages
- add seo etc.
- add common ui
- add ReactCallRoots
- add react-call
- add common ui
- add google auth

### Changed

- add CHANGELOG.md
- add version field to package-lock.json
- Update package.json
- feature/ultracite
- add GitHub workflow for automated version bumping
- apply ultracite rule
- apply auto format
- configure Biome as default formatter and update dependencies
- remove unnecessary folders
- minor commit
- feature/update-kiro-steering
- add english only to product.md
- feature/minor-fix
- update kiro hook
- feature/update-misc
- update kiro steering docs
- update setting.json
- add kiro docs
- feature/add-google-auth

### Fixed

- add auth type
- add explicit return type annotations
- change zod ver.
- downgrade zod
- home login error
- delete vars of wrangler.jsonc because auto update vars after deploy

---
