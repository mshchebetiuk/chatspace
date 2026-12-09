import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const fetchMock = vi.fn<typeof fetch>();

describe("API Client", () => {
  beforeEach(() => {
    vi.resetModules();
    fetchMock.mockReset();
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://localhost:4000");
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("should replace global fetch with a mock", () => {
    expect(vi.isMockFunction(globalThis.fetch)).toBe(true);
    expect(globalThis.fetch).toBe(fetchMock);
  });
});
