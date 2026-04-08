import "reflect-metadata";
import { Client } from "pg";
import { EventEmitter } from "node:events";
import sharedEnv from "@shared/env";
import env from "@server/env";
import createFetchMock from "vitest-fetch-mock";

// Increase the default max listeners for EventEmitter to prevent warnings in tests
EventEmitter.defaultMaxListeners = 100;

// Enable fetch mocks for testing
const fetchMocker = createFetchMock(vi);
fetchMocker.enableMocks();
fetchMocker.dontMock();

// Mock AWS SDK S3 client and related commands
vi.mock("@aws-sdk/client-s3", () => ({
  S3Client: vi.fn(() => ({
    send: vi.fn(),
  })),
  DeleteObjectCommand: vi.fn(),
  GetObjectCommand: vi.fn(),
  ObjectCannedACL: {},
}));

vi.mock("@aws-sdk/lib-storage", () => ({
  Upload: vi.fn(() => ({
    done: vi.fn(),
  })),
}));

vi.mock("@aws-sdk/s3-presigned-post", () => ({
  createPresignedPost: vi.fn(),
}));

vi.mock("@aws-sdk/s3-request-presigner", () => ({
  getSignedUrl: vi.fn(),
}));

// Set up per-worker database from the template created in globalSetup.
// Each Vitest fork gets its own database cloned from the pre-migrated template.
const workerId = process.env.VITEST_POOL_ID ?? "0";
const dbName = `outline_test_worker_${workerId}`;
const host = process.env.TEST_PG_HOST ?? "127.0.0.1";
const port = process.env.TEST_PG_PORT ?? "5432";
const user = process.env.TEST_PG_USER ?? "test";
const password = process.env.TEST_PG_PASSWORD ?? "test";

const adminClient = new Client({
  host,
  port: Number(port),
  user,
  password,
  database: "postgres",
});

await adminClient.connect();
await adminClient.query(`DROP DATABASE IF EXISTS "${dbName}"`);
await adminClient.query(
  `CREATE DATABASE "${dbName}" TEMPLATE outline_test_template`
);
await adminClient.end();

// Point Sequelize to the worker-specific database
process.env.DATABASE_URL = `postgres://${user}:${password}@${host}:${port}/${dbName}`;
process.env.PGSSLMODE = "disable";

// Load plugins before database init so they can register their models.
// In the Rolldown production build, plugins are bundled and use require().
// In Vitest (unbundled ESM), we load them via import() here instead.
await import("plugins/azure/server");
await import("plugins/discord/server");
await import("plugins/email/server");
await import("plugins/figma/server");
await import("plugins/github/server");
await import("plugins/gitlab/server");
await import("plugins/google/server");
await import("plugins/iframely/server");
await import("plugins/linear/server");
await import("plugins/notion/server");
await import("plugins/oidc/server");
await import("plugins/passkeys/server");
await import("plugins/search-postgres/server");
await import("plugins/slack/server");
await import("plugins/storage/server");
await import("plugins/webhooks/server");

// Mark plugins as loaded so PluginManager.loadPlugins() doesn't try
// to require() them again (require doesn't work in Vitest's ESM mode).
const { PluginManager } = await import("@server/utils/PluginManager");
PluginManager.markLoaded();

// Initialize the database models (must be after DATABASE_URL is set).
// Use dynamic import() so Vite's resolve aliases work (@server/).
await import("@server/storage/database");

// Import Redis after mocking (ioredis is aliased to ioredis-mock in vitest config)
const { default: Redis } = await import("ioredis");

beforeEach(() => {
  env.URL = sharedEnv.URL = "https://app.outline.dev";
});

afterEach(async () => {
  const redis = new Redis();
  await redis.flushall();
  redis.disconnect();
});
