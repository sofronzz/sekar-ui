import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test-setup.ts"],
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
    coverage: {
      provider: "v8",
      allowExternal: true,
      reporter: ["text", "json-summary", "html"],
      reportsDirectory: "./coverage",
      include: ["src/**/*.{ts,tsx}", "../react/src/**/*.{ts,tsx}"],
      exclude: [
        "**/*.test.{ts,tsx}",
        "**/*.d.ts",
        "src/test-utils/**",
        "src/test-setup.ts",
        "src/vite-env.d.ts",
      ],
      thresholds: {
        statements: 77,
        branches: 68,
        functions: 75,
        lines: 80,
      },
    },
  },
});
