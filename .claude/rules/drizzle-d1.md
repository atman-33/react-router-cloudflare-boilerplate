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

## Schema drift

The schema and the migration history can disagree silently — this repo shipped
for months with `onDelete: "cascade"` in the schema and `ON DELETE no action`
in the migration. Never change a column definition without generating the
migration in the same commit; `npm run db:generate` reporting "No schema
changes" is the check that they still agree.

## Credentials

`drizzle.config.ts` reads its Cloudflare credentials through getters, so
`db:generate` works without a populated `.env` while `db:migrate-production`
still fails loudly with the name of the missing variable. Keep that shape when
editing the config.

## Timestamps

better-auth columns use `mode: "timestamp_ms"`. Both `timestamp` and
`timestamp_ms` are INTEGER at the SQL level, so switching between them produces
no migration and silently reinterprets existing rows.
