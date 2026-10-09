import { defineConfig } from "oxlint";

export default defineConfig({
  options: {
    typeAware: true,
    typeCheck: true,
  },
  plugins: ["react", "typescript", "vitest"],
  ignorePatterns: ["dist/**", "worker-configuration.d.ts"],
});
