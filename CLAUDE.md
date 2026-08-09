# react-router-cloudflare-boilerplate

Starting point for full-stack React apps on Cloudflare: React Router v8 (SSR on
Workers), D1 + Drizzle ORM, and better-auth with GitHub/Google OAuth.

# Commands

- install: `npm install` (Node.js 22+; CI pins 22)
- dev: `npm run dev` (http://localhost:5173)
- test: `npm run test` — runs inside workerd against a real D1 binding
- check: `npm run check` — typecheck + biome (this is the gate CI enforces)
- build: `npm run build`
- deploy: `npm run deploy`
- db: `npm run db:generate` then `npm run db:migrate` (local) or
  `npm run db:migrate-production`
- auth schema: `npm run auth:db:generate` after changing the better-auth config
- bindings: `npm run cf-typegen` after editing `wrangler.jsonc` — it rewrites
  `worker-configuration.d.ts`. `dev` and `typecheck` already run it.

# Setup

`.env` and `.dev.vars` are both required and both derive from `.env.example`:
Wrangler reads `.dev.vars`, Drizzle Kit reads `.env`. Neither is committed, so a
fresh clone has to create them before anything runs.

`wrangler.jsonc` ships placeholder D1 values. Local development works with them;
deploying requires a real database created via `wrangler d1 create`.

npm 11 does not run install scripts unless the package lists them, so
`package.json` carries an `allowScripts` block for `esbuild` and `workerd` —
without it the build fails on a fresh clone with a missing binary. The keys are
exact versions, so after bumping either dependency run
`npm approve-scripts --allow-scripts-pending` and commit the updated block.

OAuth provider setup is written up in `docs/dev-notes/setup-better-auth.md`.

# Code Style

Biome with the ultracite preset decides formatting and lint — do not hand-tune
style. Three rules bite often:

- `noLeakedRender`: write `{cond ? <X /> : null}`, never `{cond && <X />}`.
- `useSortedKeys`: object literals and JSX props are sorted; let `--fix` do it.
- `noJsxPropsBind`: no arrow functions in JSX props. Hoist the handler, wrap it
  in `useCallback`, or push it into a small component that binds its own.

Suppressions need a real reason (`// biome-ignore rule: why`), and an unused
suppression is itself an error.

Files are kebab-case, including component files (`user-avatar.tsx`). Route
files are the exception and follow flat-route naming.

`app/components/ui/` is shadcn/ui output — add a primitive with
`npx shadcn@latest add <name>` rather than writing the file by hand. Everything
else under `app/components/` is ours to edit freely. The CLI prompts before
overwriting a primitive that already exists, which stalls a non-interactive
session; `yes n | npx shadcn@latest add <name>` keeps the existing files and
installs the rest.

# Language

English only, everywhere: UI copy, error messages, code comments, docs, and
commit messages. This holds regardless of the language the request is written
in.

# Workflow

- Conventional Commits (`feat:`, `fix:`, `chore:`, `refactor:`, `test:`).
- Branch from `main`; a pre-commit hook runs biome on staged files.
- CI copies `.env.example` into place, then runs `build`, `check` and `test`.
  It fails if `npm run check` leaves the tree dirty, so commit formatting
  changes rather than letting the hook rewrite them later.
- `deploy.yml` is optional continuous deployment, inert until a project sets the
  repository variable `DEPLOY_ON_MAIN` to `true`. It never migrates; it refuses
  to deploy while the production database is behind.
- Releases are cut by the manual **Version Bump** workflow: it commits the
  `package.json` / `CHANGELOG.md` bump and pushes a `vX.Y.Z` tag. Never bump
  the version or tag by hand.
- This template stays in the `0.0.x` range forever — patch only, never 1.0 —
  so its version is never mistaken for the version of a project generated from
  it. See *Versioning* in `README.md`.

<important>
- Never hand-edit `database/auth-schema.ts` or files in `drizzle/` — both are
  generated. Change `auth.ts` or `database/schema.ts` and regenerate.
- Never add a second database client. better-auth and the app both go through
  the Drizzle instance the Worker entry point exposes via `dbContext`
  (`app/lib/context.ts`); an earlier Kysely path was removed precisely because
  the two definitions drifted.
</important>
