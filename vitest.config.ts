import { cloudflareTest, readD1Migrations } from "@cloudflare/vitest-plugin";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

const testMigrations = await readD1Migrations("migrations");

export default defineConfig({
  plugins: [
    react(),
    cloudflareTest({
      wrangler: {
        configPath: "./wrangler.json",
      },
      miniflare: {
        bindings: {
          AIRMONITOR_API_TOKEN: "test-token",
          TEST_MIGRATIONS: testMigrations,
        },
      },
    }),
  ],
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    include: [
      "src/**/*.test.ts",
      "src/**/*.test.tsx",
      "test/**/*.test.ts",
      "test/**/*.test.tsx",
    ],
  },
});
