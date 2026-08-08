---
paths:
  - "app/routes/**"
  - "app/routes.ts"
---

# Routes

Routing is `@react-router/fs-routes` flat routes: the file path *is* the route,
and `app/routes.ts` only calls `flatRoutes()`. There is no route table to edit.

## Naming

- A route is a folder containing `route.tsx` (or a single `.ts` file for
  non-HTML responses like `robots[.]txt.ts`).
- `_name` is a pathless layout: `_app/` and `_landing/` wrap their children
  without adding a URL segment. `_app.home._index/` is the index route under the
  `_app` layout.
- `[.]` escapes a literal dot, as in `sitemap[.]xml.ts`.
- `$` marks a splat/param segment, as in `api.auth.$/`.

Colocate route-only components under the route folder (`_app/components/`).
Anything shared across routes belongs in `app/components/`.

## Types

Each route imports its own generated types:

```ts
import type { Route } from "./+types/route";
```

These come from `react-router typegen` (part of `npm run typecheck`). If the
import cannot be resolved, run `npm run typecheck` before assuming a real error.

## Loaders and actions

Loaders run on the Worker. Use `context.get(dbContext)` for queries and
`getAuth(context)` for the session; never construct a database or auth client
inside a route.

Return plain objects from loaders — React Router serializes them. Return a
`Response` only when the content type is not HTML (see the sitemap and robots
routes).

The typed shape of a route module:

```ts
import type { Route } from "./+types/route";

export async function loader({ request, params, context }: Route.LoaderArgs) {
  return { /* ... */ };
}

export async function action({ request, context }: Route.ActionArgs) {
  return { /* ... */ };
}

export default function Page({ loaderData }: Route.ComponentProps) {
  // ...
}
```

Prefer the `Route.ComponentProps` props over `useLoaderData()` — the props are
typed from the loader without a second import.

## Metadata

`viewport` and the document charset live in the shell in `app/root.tsx`. Route
`meta` exports should only add what is specific to that route; re-declaring the
shell's tags emits them twice.

## Style

`useFilenamingConvention` is disabled for this folder, so route filenames keep
their flat-route punctuation. Every other Biome rule still applies.
