---
name: Vitest migration plan
description: Plan for migrating from Jest+Babel to Vitest with testcontainers for Postgres-backed tests
type: project
---

Migrating test framework from Jest + babel-jest to Vitest. Goal is to eliminate Babel entirely from the project (Rolldown handles the build already).

**Why:** Babel is the last remaining slow JS toolchain in the project. Vitest uses the same Vite/OXC/Rolldown pipeline as the rest of the stack. The user explicitly prefers Vitest.

**How to apply:**

Scope:
- 210 test suites, 2640 tests across server/, app/, shared/
- 29 files use jest-specific APIs (jest.fn, jest.mock, jest.spyOn etc.) — 136 total usages
- 4 Jest projects: server (node), app (jsdom), shared-node, shared-jsdom
- Setup files: server/test/setup.ts, app/test/setup.ts, shared/test/setup.ts
- Global teardown: server/test/globalTeardown.js

Testcontainers plan (user request, 2026-04-08):
- Use testcontainers for Postgres in tests that need a database
- Shared Postgres container started in globalSetup
- Multiple databases (one per worker or test suite) for parallelism
- Run all migrations in globalSetup
- Fixtures/helpers that manage per-test database lifecycle
- Container in globalSetup, database-per-worker in project setup
