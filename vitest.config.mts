import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    projects: [
      "packages/core/vitest.config.ts",
      "packages/sdk/vitest.config.ts",
      "packages/cli/vitest.config.ts",
      "packages/extensions/*/vitest.config.ts",
      "tests/e2e/vitest.config.mts",
    ],
  },
});
