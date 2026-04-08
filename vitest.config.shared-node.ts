import path from "node:path";
import { defineProject } from "vitest/config";

export default defineProject({
  // Don't inherit plugins from root vite.config.ts
  plugins: [],
  resolve: {
    alias: {
      "@server": path.resolve(__dirname, "server"),
      "@shared": path.resolve(__dirname, "shared"),
    },
  },
  test: {
    name: "shared-node",
    include: ["shared/**/*.test.{ts,tsx}"],
    environment: "node",
    globals: true,
    setupFiles: ["__mocks__/console.js", "shared/test/setup.ts"],
  },
});
