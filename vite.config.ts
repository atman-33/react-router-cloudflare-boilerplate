import { cloudflare } from "@cloudflare/vite-plugin";
import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

// Test configuration lives in vitest.config.ts, which runs the suite inside
// workerd via @cloudflare/vitest-pool-workers.
export default defineConfig({
  plugins: [
    cloudflare({ viteEnvironment: { name: "ssr" } }),
    tailwindcss(),
    reactRouter(),
  ],
  resolve: {
    // Replaces vite-tsconfig-paths, which Vite 8 resolves natively.
    tsconfigPaths: true,
  },
});
