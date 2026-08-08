declare module "cloudflare:test" {
  // Bindings available to tests: the Worker's own bindings from
  // wrangler.jsonc, plus the migrations vitest.config.ts injects.
  interface ProvidedEnv extends Env {
    TEST_MIGRATIONS: D1Migration[];
  }
}
