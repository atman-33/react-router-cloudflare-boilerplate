import {
  cloudflareTest,
  readD1Migrations,
} from "@cloudflare/vitest-pool-workers";
import { defineConfig } from "vitest/config";

// Read once at config time so every test worker gets the same migration set.
const migrations = await readD1Migrations("./drizzle");

export default defineConfig({
  plugins: [
    cloudflareTest({
      miniflare: {
        bindings: { TEST_MIGRATIONS: migrations },
      },
      // One worker keeps the D1 database shared across test files, so
      // migrations are applied once rather than per file.
      singleWorker: true,
      wrangler: { configPath: "./wrangler.jsonc" },
    }),
  ],
  resolve: {
    // App code imports through the `~/*` alias declared in tsconfig.
    tsconfigPaths: true,
  },
  test: {
    setupFiles: ["./test/setup.ts"],
  },
});
