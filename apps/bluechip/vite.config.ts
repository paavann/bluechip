import { defineConfig, loadEnv, type ConfigEnv } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import viteTsConfigPaths from "vite-tsconfig-paths";
import { nitro } from "nitro/vite";

const appRoot = new URL(".", import.meta.url).pathname.replace(/\/$/, "");
const appSrcDir = new URL("./src", import.meta.url).pathname.replace(/\/$/, "");
const monorepoRoot = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");

export default ({ command, mode }: ConfigEnv) => {
  if (command === "serve") {
    // Load app-local .env first, then fill any missing server secrets from monorepo root .env.
    for (const dir of [appRoot, monorepoRoot]) {
      const loaded = loadEnv(mode, dir, "");
      for (const [key, value] of Object.entries(loaded)) {
        if (process.env[key] === undefined) {
          process.env[key] = value;
        }
      }
    }
  }

  return defineConfig({
    envDir: appRoot,
    resolve: {
      alias: {
        "@": appSrcDir,
      },
      dedupe: [
        "react",
        "react-dom",
        "react/jsx-runtime",
        "react/jsx-dev-runtime",
        "@tanstack/react-query",
        "@tanstack/query-core",
      ],
    },
    server: {
      host: "::",
      port: 8081,
    },
    plugins: [
      tailwindcss(),
      viteTsConfigPaths({ projects: ["./tsconfig.json"] }),
      tanstackStart({
        server: { entry: "server" },
      }),
      ...(command === "build"
        ? [
            nitro({
              preset: "cloudflare-module",
              cloudflare: {
                deployConfig: true,
                nodeCompat: true,
              },
            }),
          ]
        : []),
      viteReact(),
    ],
  });
};
