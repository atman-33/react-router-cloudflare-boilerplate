---
paths:
  - "database/**"
  - "drizzle/**"
  - "drizzle.config.ts"
---

# Drizzle + D1

## Generated files

- `database/auth-schema.ts` is produced by `npm run auth:db:generate` from the
  better-auth config in `auth.ts`. Never edit it by hand.
- `drizzle/*.sql` and `drizzle/meta/*` are produced by `npm run db:generate`.
  Never edit or delete a migration that has already been committed.

Application tables go in `database/schema.ts`, which re-exports the auth tables
so `schema` is a single object covering the whole database.

## Change flow

1. Edit `database/schema.ts` (or `auth.ts`, then `npm run auth:db:generate`).
2. `npm run db:generate` to produce the migration.
3. **Read the generated SQL.** SQLite cannot alter constraints in place, so
   Drizzle rewrites the whole table (`__new_x`, copy, drop, rename). Confirm the
   `INSERT ... SELECT` carries every column you care about.
4. `npm run db:migrate` (local) and run the test suite, which applies the same
   migrations to the test database.
5. `npm run db:migrate-production` when the change is ready to ship.

Both migrate scripts go through `wrangler d1 migrations apply`, so local and
production share one notion of what has been applied (the `d1_migrations`
table). Do not reach for `drizzle-kit migrate` instead: it tracks applied
migrations in its own `__drizzle_migrations` table, and a database that has seen
both tools will replay migrations it has already run.

## Generation is interactive

`db:generate` asks what to do when a table disappears and another appears in the
same diff — it cannot tell a rename from a drop-plus-create. A non-interactive
shell (CI, an agent session) fails there with a TTY error rather than a question.

This bites on the very first schema change of a new project, where the sample
`guestBook` table is deleted and the real tables arrive together. Run the
generate step in a real terminal, or, if nothing has been deployed yet, delete
`drizzle/` and generate a single fresh baseline instead.

## Schema drift

The schema and the migration history can disagree silently — this repo shipped
for months with `onDelete: "cascade"` in the schema and `ON DELETE no action`
in the migration. Never change a column definition without generating the
migration in the same commit; `npm run db:generate` reporting "No schema
changes" is the check that they still agree.

## drizzle.config.ts

Only `db:generate` reads this file, and generation needs nothing but the schema.
The `dbCredentials` getters are there so Drizzle Kit's own `migrate`/`push`/
`studio` commands would fail with the name of a missing `.env` variable rather
than an opaque HTTP error, should anyone run them. Migrations themselves go
through wrangler and its own login. Keep that shape when editing the config.

## Timestamps

better-auth columns use `mode: "timestamp_ms"`. Both `timestamp` and
`timestamp_ms` are INTEGER at the SQL level, so switching between them produces
no migration and silently reinterprets existing rows.
