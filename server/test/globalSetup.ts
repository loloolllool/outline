import dotenv from "dotenv";
import { PostgreSqlContainer, type StartedPostgreSqlContainer } from "@testcontainers/postgresql";
import { execSync } from "node:child_process";

// Load .env.test before anything else so SECRET_KEY etc. are available
// in forked worker processes.
dotenv.config({ path: ".env.test", override: true });

let container: StartedPostgreSqlContainer;

/**
 * Starts a PostgreSQL container, creates a template database with all
 * migrations applied, and exposes connection info via environment variables.
 *
 * Each Vitest worker fork creates its own database from the template
 * using PostgreSQL's fast template cloning (copy-on-write).
 */
export async function setup() {
  container = await new PostgreSqlContainer("postgres:16-alpine")
    .withDatabase("outline_test_template")
    .withUsername("test")
    .withPassword("test")
    .start();

  const host = container.getHost();
  const port = container.getMappedPort(5432);
  const url = `postgres://test:test@${host}:${port}/outline_test_template`;

  // Run migrations against the template database
  execSync("yarn db:migrate", {
    env: {
      ...process.env,
      DATABASE_URL: url,
      PGSSLMODE: "disable",
      NODE_ENV: "test",
    },
    stdio: "pipe",
  });

  // Mark as template for fast cloning
  const { Client } = await import("pg");
  const client = new Client({ connectionString: url });
  await client.connect();
  await client.query(
    "UPDATE pg_database SET datistemplate = true WHERE datname = 'outline_test_template'"
  );
  await client.end();

  // Expose connection info for workers
  process.env.TEST_PG_HOST = host;
  process.env.TEST_PG_PORT = String(port);
  process.env.TEST_PG_USER = "test";
  process.env.TEST_PG_PASSWORD = "test";
}

export async function teardown() {
  await container?.stop();
}
