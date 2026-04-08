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
    name: "shared-jsdom",
    include: ["shared/**/*.test.{ts,tsx}"],
    environment: "jsdom",
    globals: true,
    setupFiles: ["__mocks__/window.js"],
  },
});
