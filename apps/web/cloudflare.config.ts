import { bindings, defineConfig, exports, triggers } from "cf/config";

export default defineConfig({
  worker: {
    name: "work360",
    compatibilityDate: "2026-11-01",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "src/worker.ts",
    // A stores:push commit swaps a whole workspace; the 327 MB Entel store
    // took 26 s of CPU.
    limits: { cpuMs: 300000 },
    // The worker answers every path no asset matches, see app-shell.ts.
    assets: {
      notFoundHandling: "none",
      runWorkerFirst: ["/api/*", "/_server*"],
    },
    domains: ["work360.rising.sh"],
    // Email Routing sends meeting RSVPs to the worker's email() handler.
    triggers: [triggers.email({ addresses: ["reuniones@rising.sh"] })],
    // The three classes are live in production with SQLite storage.
    exports: {
      WorkspaceObject: exports.durableObject({ storage: "sqlite" }),
      PlatformObject: exports.durableObject({ storage: "sqlite" }),
      RegistryObject: exports.durableObject({ storage: "sqlite" }),
    },
    env: {
      APP_PUBLIC_ORIGIN: bindings.text("https://work360.rising.sh"),
      NOTIFICATION_ROUTES: bindings.text("email:resend"),
      EMAIL_FROM: bindings.text("work360 <no-reply@work360.rising.sh>"),
      ENGINE_HMAC_KEY_ID: bindings.text("work360"),
      MEETING_REPLY_ADDRESS: bindings.text("reuniones@rising.sh"),
      GOOGLE_REDIRECT_URI: bindings.text(
        "https://work360.rising.sh/api/auth/google/callback",
      ),
      GOOGLE_CLIENT_ID: bindings.secret(),
      GOOGLE_CLIENT_SECRET: bindings.secret(),
      FILES: bindings.r2({ name: "work360-files" }),
      WORKSPACE: bindings.durableObject({
        worker: "work360",
        exportName: "WorkspaceObject",
      }),
      PLATFORM: bindings.durableObject({
        worker: "work360",
        exportName: "PlatformObject",
      }),
      REGISTRY: bindings.durableObject({
        worker: "work360",
        exportName: "RegistryObject",
      }),
      ASSETS: bindings.assets(),
    },
  },
});
