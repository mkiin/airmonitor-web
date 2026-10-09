import { cloudflareTest } from "@cloudflare/vitest-plugin";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [
    react(),
    cloudflareTest({
      wrangler: {
        configPath: "./wrangler.json",
      },
      miniflare: {
        bindings: { AIRMONITOR_API_TOKEN: "test-token" },
      },
    }),
  ],
  test: {
    include: ["test/**/*.test.ts", "test/**/*.test.tsx"],
  },
});
