// Dynamic proxy to globalThis.fetch — ensures vitest-fetch-mock's
// enableMocks() replacement is always used, even if this module
// is imported before enableMocks() runs.
export default function fetchWithProxy(
  ...args: Parameters<typeof fetch>
): ReturnType<typeof fetch> {
  return globalThis.fetch(...args);
}
