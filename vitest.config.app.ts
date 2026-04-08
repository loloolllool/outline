import path from "node:path";
import { defineProject } from "vitest/config";

export default defineProject({
  plugins: [],
  resolve: {
    alias: {
      "~": path.resolve(__dirname, "app"),
      "@shared": path.resolve(__dirname, "shared"),
    },
  },
  test: {
    name: "app",
    include: ["app/**/*.test.{ts,tsx}"],
    environment: "jsdom",
    environmentOptions: { url: "http://localhost" },
    globals: true,
    setupFiles: ["__mocks__/window.js", "app/test/setup.ts"],
    css: false,
  },
});
