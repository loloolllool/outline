import { defineConfig } from "vitest/config";

export default defineConfig({
  // Override root vite.config.ts plugins — @vitejs/plugin-react-oxc
  // requires rolldown-vite which Vitest doesn't use.
  plugins: [],
  test: {
    projects: [
      "vitest.config.server.ts",
      "vitest.config.app.ts",
      "vitest.config.shared-node.ts",
      "vitest.config.shared-jsdom.ts",
    ],
  },
});
