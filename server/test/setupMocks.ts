// This file runs first — before any other setup files or test imports.
// Load .env.test so SECRET_KEY, DATABASE_URL etc. are available when
// @server/env is first imported (static imports are hoisted).
import dotenv from "dotenv";
dotenv.config({ path: ".env.test" });

// Note: ioredis is aliased to ioredis-mock at the Vite resolve level in vitest.config.server.ts.

vi.mock("@server/utils/MutexLock");
vi.mock("@server/utils/CacheHelper");

// Mock AWS SDK signature module to prevent aws_logger open handle
vi.mock("@aws-sdk/signature-v4-crt", () => ({}));
