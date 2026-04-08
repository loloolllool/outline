// This file runs first — before any other setup files or test imports.
// Load .env.test so SECRET_KEY, DATABASE_URL etc. are available when
// @server/env is first imported (static imports are hoisted).
import dotenv from "dotenv";
dotenv.config({ path: ".env.test", override: true });

// Note: ioredis is aliased to ioredis-mock at the Vite resolve level in vitest.config.server.ts.
// Note: bull is aliased to server/__mocks__/bull.ts at the Vite resolve level.

vi.mock("@server/utils/MutexLock");
vi.mock("@server/utils/CacheHelper");

// Mock AWS SDK signature module to prevent aws_logger open handle
vi.mock("@aws-sdk/signature-v4-crt", () => ({}));

// Manual mocks from server/__mocks__/ that Jest auto-detected.
// Vitest requires explicit vi.mock() with factory to use these.
// The factory must return the full module shape.
vi.mock("dd-trace", async () => {
  const mock = await import("@server/__mocks__/dd-trace");
  return { ...mock, default: mock.mockTracer };
});
vi.mock("fetch-with-proxy", async () => import("@server/__mocks__/fetch-with-proxy"));
vi.mock("request-filtering-agent", async () => import("@server/__mocks__/request-filtering-agent"));
