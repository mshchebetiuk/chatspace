import { describe, it, expect, afterEach, vi } from "vitest";

function isOkResponse(value: unknown): value is { ok: boolean } {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    "ok" in value &&
    typeof value.ok === "boolean"
  );
}

describe("API request cancellation with AbortController", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("Test №1 - AbortController initial state", () => {
    const controller = new AbortController();
    expect(controller.signal.aborted).toBe(false);
  });

  it("Test №2 - AbortController cancellation", () => {
    const controller = new AbortController();

    controller.abort();
    expect(controller.signal.aborted).toBe(true);
  });

  it("Test №3 - Aborted API request", async () => {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_API_URL", "https://localhost:4000");

    const { apiGet } = await import("./api");
    const { ApiError } = await import("./apiError");

    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockImplementation((_input, init) => {
        if (init?.signal?.aborted) {
          return Promise.reject(
            new DOMException("The operation was aborted.", "AbortError"),
          );
        }

        return Promise.resolve(
          new Response(JSON.stringify({ ok: true }), { status: 200 }),
        );
      });

    const controller = new AbortController();
    controller.abort();

    let caughtError: unknown;

    try {
      await apiGet(
        "/test-endpoint",
        {
          responseType: "json",
          validateData: isOkResponse,
        },
        { signal: controller.signal },
      );
    } catch (error) {
      caughtError = error;
    }

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(caughtError).toBeInstanceOf(Error);
    expect((caughtError as Error).name).toBe("AbortError");
    expect(caughtError).not.toBeInstanceOf(ApiError);
  });
});
