/// <reference types="vitest/config" />
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    coverage: {
      include: ["src/**/*.ts"],
      thresholds: {
        // 100 percent functions; the statements floor leaves room for the
        // import-time throws the entry-point boundary rules keep out of tests.
        functions: 100,
        statements: 95,
        lines: 95,
      },
    },
  },
});
