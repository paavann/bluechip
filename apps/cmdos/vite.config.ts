// @lovable.dev/vite-tanstack-config already includes tanstackStart, viteReact, tailwindcss,
// tsConfigPaths, nitro, VITE_* env injection, @ path alias, React/TanStack dedupe, and error loggers.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { loadEnv, type ConfigEnv } from "vite";

const monorepoRoot = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");

const tanstackViteConfig = defineConfig({
  tanstackStart: {
    server: { entry: "server" },
  },
  vite: {
    envDir: monorepoRoot,
  },
});

// Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper),
// and hydrate server process.env from monorepo root .env* files during `vite dev`.
export default async (env: ConfigEnv) => {
  if (env.command === "serve") {
    const loaded = loadEnv(env.mode, monorepoRoot, "");
    for (const [key, value] of Object.entries(loaded)) {
      if (process.env[key] === undefined) {
        process.env[key] = value;
      }
    }
  }
  return tanstackViteConfig(env);
};
