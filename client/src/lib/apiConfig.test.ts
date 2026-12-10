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

  it("should reject an invalid API URL", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "invalid-url");
    await expect(import("./apiConfig")).rejects.toThrow(Error);
  });

  it("should reject unsupported URL protocols", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "ftp://localhost:4000");
    await expect(import("./apiConfig")).rejects.toThrow(Error);
  });

  it("should reject URLs containing credentials", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "https://user:password@localhost:4000");
    await expect(import("./apiConfig")).rejects.toThrow(Error);
  });

  it("should reject URLs containing query parameters", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "https://localhost:4000?debug=true");
    await expect(import("./apiConfig")).rejects.toThrow(Error);
  });

  it("should reject URLs containing hash fragments", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "https://localhost:4000#section");
    await expect(import("./apiConfig")).rejects.toThrow(Error);
  });

  it("should normalize whitespace and trailing slashes", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "https://example.com/api///   ");
    const { API_BASE_URL } = await import("./apiConfig");

    expect(API_BASE_URL).toBe("https://example.com/api");
  });

  it("should build URL with a leading slash", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://localhost:4000");
    const { buildApiUrl } = await import("./apiConfig");

    expect(buildApiUrl("/health")).toBe("http://localhost:4000/health");
  });

  it("should build URL without a leading slash", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://localhost:4000");
    const { buildApiUrl } = await import("./apiConfig");

    expect(buildApiUrl("health")).toBe("http://localhost:4000/health");
  });

  it("should normalize multiple leading slashes", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://localhost:4000");
    const { buildApiUrl } = await import("./apiConfig");

    expect(buildApiUrl("///health")).toBe("http://localhost:4000/health");
  });

  it("should trim endpoint whitespace", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "  http://localhost:4000  ");
    const { buildApiUrl } = await import("./apiConfig");

    expect(buildApiUrl("  /health  ")).toBe("http://localhost:4000/health");
  });

  it("should return base URL for an empty endpoint", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://localhost:4000");
    const { buildApiUrl } = await import("./apiConfig");

    expect(buildApiUrl("")).toBe("http://localhost:4000");
  });

  it("should reject an absolute endpoint URL", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://localhost:4000");
    const { buildApiUrl } = await import("./apiConfig");

    expect(() => buildApiUrl("https://example.com/health")).toThrow(Error);
  });
});
