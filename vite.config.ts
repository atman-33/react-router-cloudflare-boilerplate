import { cloudflare } from "@cloudflare/vite-plugin";
import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import tsconfigPaths from "vite-tsconfig-paths";
import { defineConfig } from "vitest/config";

export default defineConfig(({ mode }) => {
  const isTest = mode === "test";

  return {
    plugins: [
      // The Cloudflare and React Router plugins both build the Worker entry,
      // which Vitest does not run. Loading them under `test` makes Vitest fail
      // at startup while it evaluates the Worker module.
      ...(isTest ? [] : [cloudflare({ viteEnvironment: { name: "ssr" } })]),
      tailwindcss(),
      ...(isTest ? [] : [reactRouter()]),
      tsconfigPaths(),
    ],
    test: {
      globals: true,
      setupFiles: ["./test/setup.ts"],
    },
  };
});
