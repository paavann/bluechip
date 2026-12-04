import { defineConfig, loadEnv, type ConfigEnv } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import viteTsConfigPaths from "vite-tsconfig-paths";
import { nitro } from "nitro/vite";

const monorepoRoot = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const appSrcDir = new URL("./src", import.meta.url).pathname.replace(/\/$/, "");

export default ({ command, mode }: ConfigEnv) => {
  if (command === "serve") {
    const loaded = loadEnv(mode, monorepoRoot, "");
    for (const [key, value] of Object.entries(loaded)) {
      if (process.env[key] === undefined) {
        process.env[key] = value;
      }
    }
  }

  return defineConfig({
    envDir: monorepoRoot,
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
      port: 8080,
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
