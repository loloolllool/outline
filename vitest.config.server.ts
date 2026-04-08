import path from "node:path";
import dotenv from "dotenv";
import { defineProject } from "vitest/config";
import { oxcDecorators } from "./server/test/vitestOxcPlugin";

// Parse .env.test to inject into worker processes via test.env.
// Workers are forked processes that don't inherit config-time env changes.
const testEnv = dotenv.config({ path: ".env.test" }).parsed ?? {};

export default defineProject({
  plugins: [
    // OXC plugin for legacy decorator + emitDecoratorMetadata support.
    // Standard Vite strips types but doesn't emit decorator metadata,
    // which Sequelize-typescript needs to infer column types.
    oxcDecorators() as any,
  ],
  resolve: {
    alias: {
      "@server": path.resolve(__dirname, "server"),
      "@shared": path.resolve(__dirname, "shared"),
      "plugins": path.resolve(__dirname, "plugins"),
      // Alias ioredis to its mock at the resolve level, replacing
      // the jest.mock("ioredis") call from setupMocks.js.
      "ioredis": "ioredis-mock",
      // Manual mocks from server/__mocks__/ — only packages that don't
      // have deep imports (dd-trace has dd-trace/ext/tags so can't be aliased).
      "bull": path.resolve(__dirname, "server/__mocks__/bull.ts"),
    },
  },
  test: {
    name: "server",
    include: ["server/**/*.test.{ts,tsx}", "plugins/**/*.test.{ts,tsx}"],
    environment: "node",
    globals: true,
    env: testEnv,
    setupFiles: [
      "__mocks__/console.js",
      "server/test/setupMocks.ts",
      "server/test/setup.ts",
    ],
    globalSetup: "server/test/globalSetup.ts",
    pool: "forks",
    testTimeout: 10000,
  },
});
