import { applyD1Migrations, env } from "cloudflare:test";
import { afterEach, vi } from "vitest";

// Bring the test D1 database up to the same schema as `drizzle/`, so tests
// exercise the real migrations rather than a hand-maintained fixture schema.
await applyD1Migrations(env.DB, env.TEST_MIGRATIONS);

// Keep mock state from leaking between test files.
afterEach(() => {
  vi.restoreAllMocks();
});
