import { basename, resolve } from "node:path";

import { cloudflare } from "@cloudflare/vite-plugin";
import type { Plugin } from "vite";

import { workersAssetsPlugin } from "./workers-assets.ts";

// The server modules that differ by target. A Workers build resolves each to
// its `.workers.ts` sibling, wherever and however it is imported.
const TARGET_MODULES = ["src/server/entrypoints/runtime.ts"].map((path) =>
  resolve(import.meta.dirname, path),
);
const TARGET_NAMES = new Set(
  TARGET_MODULES.map((path) => basename(path, ".ts")),
);

const WORKER_ENVIRONMENT = "worker";
const STUB_ID = "\0bun-sqlite-stub";

export type BuildTarget = "bun" | "workers";

export function resolveBuildTarget(env: NodeJS.ProcessEnv): BuildTarget {
  return env.BUILD_TARGET === "workers" ? "workers" : "bun";
}

export function buildTargetPlugin(target: BuildTarget): Plugin[] {
  if (target === "bun") {
    return [];
  }
  return [
    // The Worker is its own environment. The ssr environment stays a plain
    // server bundle because the shell prerender imports it under Bun, which
    // cannot load `cloudflare:workers`.
    ...cloudflare({ viteEnvironment: { name: WORKER_ENVIRONMENT } }),
    workersAssetsPlugin(),
    // The Cloudflare plugin loads cloudflare.config.ts, which needs Node, so a
    // Workers build runs vite under Node. The shell prerender imports the ssr
    // bundle there, and that bundle holds the Bun store. The shell renders no
    // page data and opens no database.
    {
      name: "workers-ssr-bun-sqlite-stub",
      enforce: "pre",
      applyToEnvironment: (environment) => environment.name === "ssr",
      resolveId: (source) => (source === "bun:sqlite" ? STUB_ID : null),
      load: (id) =>
        id === STUB_ID
          ? 'export class Database { constructor() { throw new Error("bun:sqlite is not available in a Workers build"); } }'
          : null,
    },
    {
      name: "workers-target-modules",
      enforce: "pre",
      applyToEnvironment: (environment) =>
        environment.name === WORKER_ENVIRONMENT,
      async resolveId(source, importer, options) {
        if (!TARGET_NAMES.has(basename(source, ".ts"))) {
          return null;
        }
        const resolved = await this.resolve(source, importer, {
          ...options,
          skipSelf: true,
        });
        return resolved && TARGET_MODULES.includes(resolved.id)
          ? resolved.id.replace(/\.ts$/, ".workers.ts")
          : null;
      },
    },
  ];
}
