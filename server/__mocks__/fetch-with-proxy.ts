// Mock fetch-with-proxy to just use the global fetch (which is already
// mocked by vitest-fetch-mock in the test setup).
export default fetch;
