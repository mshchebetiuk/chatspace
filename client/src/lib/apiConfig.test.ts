import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

describe("API Configuration", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("should expose valid NEXT_PUBLIC_API_URL as API_BASE_URL", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://localhost:4000");

    const { API_BASE_URL } = await import("./apiConfig");

    expect(API_BASE_URL).toBe("http://localhost:4000");
  });

  it("should reject import when NEXT_PUBLIC_API_URL is undefined", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", undefined);
    await expect(import("./apiConfig")).rejects.toThrow(Error);
  });

  it("should reject import when NEXT_PUBLIC_API_URL is empty", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");
    await expect(import("./apiConfig")).rejects.toThrow(Error);
  });

  it("should reject import when NEXT_PUBLIC_API_URL contains only whitespace", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "  ");
    await expect(import("./apiConfig")).rejects.toThrow(Error);
  });
});
