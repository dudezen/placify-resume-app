// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, cloudflare (build-only),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... } }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
// @cloudflare/vite-plugin builds from this — wrangler.jsonc main alone is insufficient.
export default defineConfig({
  tanstackStart: {
    server: { entry: "server" },
  },
  vite: {
    plugins: [
      {
        name: "bridge-rolldown-to-rollup",
        configResolved(config) {
          for (const env of Object.values(config.environments)) {
            const build = env.build as unknown as Record<string, unknown>;
            const rolldown = build.rolldownOptions as Record<string, unknown> | undefined;
            const rollup = (build.rollupOptions ??= {}) as Record<string, unknown>;
            if (rolldown?.input && !rollup.input) {
              rollup.input = rolldown.input;
            }
          }
        },
      },
    ],
  },
});
