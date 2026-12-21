import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const fetchMock = vi.fn<typeof fetch>();

function isOkResponse(value: unknown): value is { ok: boolean } {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  return "ok" in value && typeof value.ok === "boolean";
}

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

  it("should send a GET request to the correct URL", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );

    const { apiGet } = await import("./api");

    await apiGet("/health", {
      responseType: "json",
      validateData: isOkResponse,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:4000/health");
  });

  it("should use the GET HTTP method", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );

    const { apiGet } = await import("./api");

    await apiGet("/health", {
      responseType: "json",
      validateData: isOkResponse,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, options] = fetchMock.mock.calls[0];
    expect(options?.method).toBe("GET");
  });

  it("should not include a request body for GET", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );

    const { apiGet } = await import("./api");

    await apiGet("/health", {
      responseType: "json",
      validateData: isOkResponse,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, options] = fetchMock.mock.calls[0];
    expect(options?.body).toBeUndefined();
  });

  it("should include the default Accept header", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );

    const { apiGet } = await import("./api");

    await apiGet("/health", {
      responseType: "json",
      validateData: isOkResponse,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, options] = fetchMock.mock.calls[0];
    const headers = new Headers(options?.headers);
    expect(headers.get("Accept")).toBe("application/json");
  });

  it("should return validated JSON response data", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );

    const { apiGet } = await import("./api");

    const result = await apiGet("/health", {
      responseType: "json",
      validateData: isOkResponse,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(result).toEqual({ ok: true });
  });

  const requestBody = {
    content: "Hello, ChatSpace!",
  };

  it("should send a POST request to the correct URL", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), { status: 201 }),
    );

    const { apiPost } = await import("./api");

    await apiPost(
      "/messages",
      { responseType: "json", validateData: isOkResponse },
      requestBody,
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:4000/messages");
  });

  it("should use the POST HTTP method", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), { status: 201 }),
    );

    const { apiPost } = await import("./api");

    await apiPost(
      "/messages",
      { responseType: "json", validateData: isOkResponse },
      requestBody,
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, options] = fetchMock.mock.calls[0];
    expect(options?.method).toBe("POST");
  });

  it("should serialize the POST request body to JSON", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), { status: 201 }),
    );

    const { apiPost } = await import("./api");

    await apiPost(
      "/messages",
      { responseType: "json", validateData: isOkResponse },
      requestBody,
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, options] = fetchMock.mock.calls[0];
    expect(options?.body).toBe(JSON.stringify(requestBody));
  });

  it("should include the JSON Content-Type header", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), { status: 201 }),
    );

    const { apiPost } = await import("./api");

    await apiPost(
      "/messages",
      { responseType: "json", validateData: isOkResponse },
      requestBody,
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, options] = fetchMock.mock.calls[0];
    const headers = new Headers(options?.headers);
    expect(headers.get("Content-Type")).toBe("application/json");
  });

  it("should include the default Accept header for POST", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), { status: 201 }),
    );

    const { apiPost } = await import("./api");

    await apiPost(
      "/messages",
      { responseType: "json", validateData: isOkResponse },
      requestBody,
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, options] = fetchMock.mock.calls[0];
    const headers = new Headers(options?.headers);
    expect(headers.get("Accept")).toBe("application/json");
  });

  it("should handle POST requests without a body", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), { status: 201 }),
    );

    const { apiPost } = await import("./api");

    await apiPost("/messages", {
      responseType: "json",
      validateData: isOkResponse,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, options] = fetchMock.mock.calls[0];
    const headers = new Headers(options?.headers);
    expect(options?.body).toBeUndefined();
    expect(headers.get("Content-Type")).toBeNull();
  });

  it("should return validated POST response body", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), { status: 201 }),
    );

    const { apiPost } = await import("./api");

    const result = await apiPost(
      "/messages",
      { responseType: "json", validateData: isOkResponse },
      requestBody,
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(result).toEqual({ ok: true });
  });

  const updateBody = {
    content: "Updated ChatSpace message",
  };

  it("should send a PATCH request to the correct URL", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );

    const { apiPatch } = await import("./api");

    await apiPatch(
      "/messages/1",
      { responseType: "json", validateData: isOkResponse },
      updateBody,
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:4000/messages/1");
  });

  it("should use the PATCH HTTP method", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );

    const { apiPatch } = await import("./api");

    await apiPatch(
      "/messages/1",
      { responseType: "json", validateData: isOkResponse },
      updateBody,
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, options] = fetchMock.mock.calls[0];
    expect(options?.method).toBe("PATCH");
  });

  it("should serialize the PATCH request body to JSON", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );

    const { apiPatch } = await import("./api");

    await apiPatch(
      "/messages/1",
      { responseType: "json", validateData: isOkResponse },
      updateBody,
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, options] = fetchMock.mock.calls[0];
    expect(options?.body).toBe(JSON.stringify(updateBody));
  });

  it("should include the JSON Content-Type header for PATCH", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );

    const { apiPatch } = await import("./api");

    await apiPatch(
      "/messages/1",
      { responseType: "json", validateData: isOkResponse },
      updateBody,
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, options] = fetchMock.mock.calls[0];
    const headers = new Headers(options?.headers);
    expect(headers.get("Content-Type")).toBe("application/json");
  });

  it("should include the default Accept header of PATCH", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );

    const { apiPatch } = await import("./api");

    await apiPatch(
      "/messages/1",
      { responseType: "json", validateData: isOkResponse },
      updateBody,
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, options] = fetchMock.mock.calls[0];
    const headers = new Headers(options?.headers);
    expect(headers.get("Accept")).toBe("application/json");
  });

  it("should handle PATCH requests without a body", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );

    const { apiPatch } = await import("./api");

    await apiPatch("/messages/1", {
      responseType: "json",
      validateData: isOkResponse,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, options] = fetchMock.mock.calls[0];
    const headers = new Headers(options?.headers);
    expect(options?.body).toBeUndefined();
    expect(headers.get("Content-Type")).toBeNull();
  });

  it("should return validated PATCH response data", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );

    const { apiPatch } = await import("./api");

    const result = await apiPatch(
      "/messages/1",
      { responseType: "json", validateData: isOkResponse },
      updateBody,
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(result).toEqual({ ok: true });
  });

  it("should send a DELETE request to the correct URL", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );

    const { apiDelete } = await import("./api");

    await apiDelete("/messages/1", {
      responseType: "json",
      validateData: isOkResponse,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:4000/messages/1");
  });

  it("should use the DELETE HTTP method", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );

    const { apiDelete } = await import("./api");

    await apiDelete("/messages/1", {
      responseType: "json",
      validateData: isOkResponse,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, options] = fetchMock.mock.calls[0];
    expect(options?.method).toBe("DELETE");
  });

  it("should not include a request body for DELETE", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );

    const { apiDelete } = await import("./api");

    await apiDelete("/messages/1", {
      responseType: "json",
      validateData: isOkResponse,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, options] = fetchMock.mock.calls[0];
    expect(options?.body).toBeUndefined();
  });

  it("should include the default Accept header for DELETE", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );

    const { apiDelete } = await import("./api");

    await apiDelete("/messages/1", {
      responseType: "json",
      validateData: isOkResponse,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, options] = fetchMock.mock.calls[0];
    const headers = new Headers(options?.headers);
    expect(headers.get("Accept")).toBe("application/json");
  });

  it("should not include a default Content-Type header for DELETE", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );

    const { apiDelete } = await import("./api");

    await apiDelete("/messages/1", {
      responseType: "json",
      validateData: isOkResponse,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, options] = fetchMock.mock.calls[0];
    const headers = new Headers(options?.headers);
    expect(headers.get("Content-Type")).toBeNull();
  });

  it("should return validated DELETE response data", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );

    const { apiDelete } = await import("./api");

    const result = await apiDelete("/messages/1", {
      responseType: "json",
      validateData: isOkResponse,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(result).toEqual({ ok: true });
  });

  it("should return undefined for a 204 DELETE response", async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }));

    const { apiDelete } = await import("./api");

    const result = await apiDelete("/messages/1", {
      responseType: "void",
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(result).toBeUndefined();
  });

  it("should forward custom headers", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );

    const { apiGet } = await import("./api");

    await apiGet(
      "/health",
      { responseType: "json", validateData: isOkResponse },
      { headers: { "X-Custom-Header": "test-value" } },
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, options] = fetchMock.mock.calls[0];
    const headers = new Headers(options?.headers);
    expect(headers.get("X-Custom-Header")).toBe("test-value");
  });

  it("should forward the Authorization header", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );

    const { apiGet } = await import("./api");

    await apiGet(
      "/health",
      { responseType: "json", validateData: isOkResponse },
      { headers: { Authorization: "Bearer test-token" } },
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, options] = fetchMock.mock.calls[0];
    const headers = new Headers(options?.headers);
    expect(headers.get("Authorization")).toBe("Bearer test-token");
  });

  it("should allow overriding the Accept header", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );

    const { apiGet } = await import("./api");

    await apiGet(
      "/health",
      { responseType: "json", validateData: isOkResponse },
      { headers: { Accept: "text/plain" } },
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, options] = fetchMock.mock.calls[0];
    const headers = new Headers(options?.headers);
    expect(headers.get("Accept")).toBe("text/plain");
  });

  it("should keep JSON Content-Type when posting a JSON body with custom options", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), { status: 201 }),
    );

    const { apiPost } = await import("./api");

    await apiPost(
      "/messages",
      { responseType: "json", validateData: isOkResponse },
      { content: "Hello, ChatSpace!" },
      { headers: { "Content-Type": "text/plain" } },
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, options] = fetchMock.mock.calls[0];
    const headers = new Headers(options?.headers);
    expect(headers.get("Content-Type")).toBe("application/json");
  });

  it("should forward request credentials", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );

    const { apiGet } = await import("./api");

    await apiGet(
      "/messages",
      { responseType: "json", validateData: isOkResponse },
      { credentials: "include" },
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, options] = fetchMock.mock.calls[0];
    expect(options?.credentials).toBe("include");
  });

  it("should forward the AbortSignal instance", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );

    const { apiGet } = await import("./api");
    const controller = new AbortController();

    await apiGet(
      "/health",
      { responseType: "json", validateData: isOkResponse },
      { signal: controller.signal },
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, options] = fetchMock.mock.calls[0];
    expect(options?.signal).toBe(controller.signal);
  });

  it("should forward additional RequestInit options such as cache", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );

    const { apiGet } = await import("./api");

    await apiGet(
      "/health",
      { responseType: "json", validateData: isOkResponse },
      { cache: "no-store" },
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, options] = fetchMock.mock.calls[0];
    expect(options?.cache).toBe("no-store");
  });

  it("should parse a valid JSON response", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );

    const { apiRequest } = await import("./api");

    const result = await apiRequest(
      "/health",
      { responseType: "json", validateData: isOkResponse },
      { method: "GET" },
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(result).toEqual({ ok: true });
  });

  it("should parse valid JSON containing a false boolean", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: false }), { status: 200 }),
    );

    const { apiRequest } = await import("./api");

    const result = await apiRequest(
      "/health",
      { responseType: "json", validateData: isOkResponse },
      { method: "GET" },
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(result).toEqual({ ok: false });
  });

  it("should throw ApiError for malformed JSON", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response("{invalid json}", { status: 200 }),
    );

    const { apiRequest } = await import("./api");
    const { ApiError } = await import("./apiError");

    const requestPromise = apiRequest(
      "/health",
      { responseType: "json", validateData: isOkResponse },
      { method: "GET" },
    );

    await expect(requestPromise).rejects.toBeInstanceOf(ApiError);
    await expect(requestPromise).rejects.toMatchObject({
      message: "Invalid JSON response",
      status: 200,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should throw ApiError for an empty JSON response body", async () => {
    fetchMock.mockResolvedValueOnce(new Response("", { status: 200 }));

    const { apiRequest } = await import("./api");
    const { ApiError } = await import("./apiError");

    const requestPromise = apiRequest(
      "/health",
      { responseType: "json", validateData: isOkResponse },
      { method: "GET" },
    );

    await expect(requestPromise).rejects.toBeInstanceOf(ApiError);
    await expect(requestPromise).rejects.toMatchObject({
      message: "Invalid JSON response",
      status: 200,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should throw ApiError when the response contains HTML instead of JSON", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response("<html><body>Error</body></html>", {
        status: 200,
        headers: {
          "Content-Type": "text/html",
        },
      }),
    );

    const { apiRequest } = await import("./api");
    const { ApiError } = await import("./apiError");

    const requestPromise = apiRequest(
      "/health",
      { responseType: "json", validateData: isOkResponse },
      { method: "GET" },
    );

    await expect(requestPromise).rejects.toBeInstanceOf(ApiError);
    await expect(requestPromise).rejects.toMatchObject({
      message: "Invalid JSON response",
      status: 200,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should return undefined for a 204 No Content response", async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }));

    const { apiRequest } = await import("./api");

    const result = await apiRequest(
      "/messages/1",
      { responseType: "void" },
      { method: "DELETE" },
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(result).toBeUndefined();
  });

  it("should return undefined for a 205 Reset Content response", async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 205 }));

    const { apiRequest } = await import("./api");

    const result = await apiRequest(
      "/messages/1",
      { responseType: "void" },
      { method: "PATCH" },
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(result).toBeUndefined();
  });

  it("should not parse JSON for a 204 No Content response", async () => {
    const response = new Response(null, { status: 204 });
    const jsonSpy = vi.spyOn(response, "json");
    fetchMock.mockResolvedValueOnce(response);

    const { apiRequest } = await import("./api");

    await apiRequest(
      "/messages/1",
      { responseType: "void" },
      { method: "DELETE" },
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(jsonSpy).not.toHaveBeenCalled();
  });

  it("should not parse JSON for a 205 Reset Content response", async () => {
    const response = new Response(null, { status: 205 });
    const jsonSpy = vi.spyOn(response, "json");
    fetchMock.mockResolvedValueOnce(response);

    const { apiRequest } = await import("./api");

    await apiRequest(
      "/messages/1",
      { responseType: "void" },
      { method: "PATCH" },
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(jsonSpy).not.toHaveBeenCalled();
  });

  it("should reject a 204 response when JSON is expected", async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }));

    const { apiRequest } = await import("./api");
    const { ApiError } = await import("./apiError");

    const requestPromise = apiRequest(
      "/messages/1",
      { responseType: "json", validateData: isOkResponse },
      { method: "DELETE" },
    );

    await expect(requestPromise).rejects.toBeInstanceOf(ApiError);
    await expect(requestPromise).rejects.toMatchObject({
      message: "Expected JSON response body, received empty status 204",
      status: 204,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should reject a 205 response when JSON is expected", async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 205 }));

    const { apiRequest } = await import("./api");
    const { ApiError } = await import("./apiError");

    const requestPromise = apiRequest(
      "/messages/1",
      { responseType: "json", validateData: isOkResponse },
      { method: "PATCH" },
    );

    await expect(requestPromise).rejects.toBeInstanceOf(ApiError);
    await expect(requestPromise).rejects.toMatchObject({
      message: "Expected JSON response body, received empty status 205",
      status: 205,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should reject a 200 response when void is expected", async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 200 }));

    const { apiRequest } = await import("./api");
    const { ApiError } = await import("./apiError");

    const requestPromise = apiRequest(
      "/messages/1",
      { responseType: "void" },
      { method: "DELETE" },
    );

    await expect(requestPromise).rejects.toBeInstanceOf(ApiError);
    await expect(requestPromise).rejects.toMatchObject({
      message: "Expected empty response (204 or 205), received status 200",
      status: 200,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should reject a 201 response when void is expected", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), { status: 201 }),
    );

    const { apiRequest } = await import("./api");
    const { ApiError } = await import("./apiError");

    const requestPromise = apiRequest(
      "/messages/1",
      { responseType: "void" },
      { method: "POST" },
    );

    await expect(requestPromise).rejects.toBeInstanceOf(ApiError);
    await expect(requestPromise).rejects.toMatchObject({
      message: "Expected empty response (204 or 205), received status 201",
      status: 201,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should reject JSON with an invalid property type", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: "true" }), { status: 200 }),
    );

    const { apiRequest } = await import("./api");
    const { ApiError } = await import("./apiError");

    const requestPromise = apiRequest(
      "/health",
      { responseType: "json", validateData: isOkResponse },
      { method: "GET" },
    );

    await expect(requestPromise).rejects.toBeInstanceOf(ApiError);
    await expect(requestPromise).rejects.toMatchObject({
      message: "Response data failed validation",
      status: 200,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should reject JSON with a missing required property", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({}), { status: 200 }),
    );

    const { apiRequest } = await import("./api");
    const { ApiError } = await import("./apiError");

    const requestPromise = apiRequest(
      "/health",
      { responseType: "json", validateData: isOkResponse },
      { method: "GET" },
    );

    await expect(requestPromise).rejects.toBeInstanceOf(ApiError);
    await expect(requestPromise).rejects.toMatchObject({
      message: "Response data failed validation",
      status: 200,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should throw ApiError for a 400 Bad response", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          success: false,
          error: "Invalid request body",
        }),
        { status: 400 },
      ),
    );

    const { apiRequest } = await import("./api");
    const { ApiError } = await import("./apiError");

    const requestPromise = apiRequest(
      "/messages",
      { responseType: "json", validateData: isOkResponse },
      { method: "POST" },
    );

    await expect(requestPromise).rejects.toBeInstanceOf(ApiError);
    await expect(requestPromise).rejects.toMatchObject({
      message: "Invalid request body",
      status: 400,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should throw ApiError for a 401 Unauthorized response", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          success: false,
          error: "Unauthorized",
        }),
        { status: 401 },
      ),
    );

    const { apiRequest } = await import("./api");
    const { ApiError } = await import("./apiError");

    const requestPromise = apiRequest(
      "/messages",
      { responseType: "json", validateData: isOkResponse },
      { method: "GET" },
    );

    await expect(requestPromise).rejects.toBeInstanceOf(ApiError);
    await expect(requestPromise).rejects.toMatchObject({
      message: "Unauthorized",
      status: 401,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should throw ApiError for a 403 Forbidden response", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          success: false,
          error: "Access denied",
        }),
        { status: 403 },
      ),
    );

    const { apiRequest } = await import("./api");
    const { ApiError } = await import("./apiError");

    const requestPromise = apiRequest(
      "/messages",
      { responseType: "json", validateData: isOkResponse },
      { method: "DELETE" },
    );

    await expect(requestPromise).rejects.toBeInstanceOf(ApiError);
    await expect(requestPromise).rejects.toMatchObject({
      message: "Access denied",
      status: 403,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should throw ApiError for a 404 Not Found response", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          success: false,
          error: "Message not found",
        }),
        { status: 404 },
      ),
    );

    const { apiRequest } = await import("./api");
    const { ApiError } = await import("./apiError");

    const requestPromise = apiRequest(
      "/messages",
      { responseType: "json", validateData: isOkResponse },
      { method: "GET" },
    );

    await expect(requestPromise).rejects.toBeInstanceOf(ApiError);
    await expect(requestPromise).rejects.toMatchObject({
      message: "Message not found",
      status: 404,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should throw ApiError for a 409 Conflict response", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          success: false,
          error: "Resource conflict",
        }),
        { status: 409 },
      ),
    );

    const { apiRequest } = await import("./api");
    const { ApiError } = await import("./apiError");

    const requestPromise = apiRequest(
      "/messages",
      { responseType: "json", validateData: isOkResponse },
      { method: "POST" },
    );

    await expect(requestPromise).rejects.toBeInstanceOf(ApiError);
    await expect(requestPromise).rejects.toMatchObject({
      message: "Resource conflict",
      status: 409,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should throw ApiError for a 429 Too Many Requets response", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          success: false,
          error: "Too many requests",
        }),
        { status: 429 },
      ),
    );

    const { apiRequest } = await import("./api");
    const { ApiError } = await import("./apiError");

    const requestPromise = apiRequest(
      "/messages",
      { responseType: "json", validateData: isOkResponse },
      { method: "POST" },
    );

    await expect(requestPromise).rejects.toBeInstanceOf(ApiError);
    await expect(requestPromise).rejects.toMatchObject({
      message: "Too many requests",
      status: 429,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should throw ApiError for a 500 Internal Server Error response", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          success: false,
          error: "Internal server error",
        }),
        { status: 500 },
      ),
    );

    const { apiRequest } = await import("./api");
    const { ApiError } = await import("./apiError");

    const requestPromise = apiRequest(
      "/health",
      { responseType: "json", validateData: isOkResponse },
      { method: "GET" },
    );

    await expect(requestPromise).rejects.toBeInstanceOf(ApiError);
    await expect(requestPromise).rejects.toMatchObject({
      message: "Internal server error",
      status: 500,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should throw ApiError for a 503 Service Unavailable response", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          success: false,
          error: "Service unavailable",
        }),
        { status: 503 },
      ),
    );

    const { apiRequest } = await import("./api");
    const { ApiError } = await import("./apiError");

    const requestPromise = apiRequest(
      "/health",
      { responseType: "json", validateData: isOkResponse },
      { method: "GET" },
    );

    await expect(requestPromise).rejects.toBeInstanceOf(ApiError);
    await expect(requestPromise).rejects.toMatchObject({
      message: "Service unavailable",
      status: 503,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should use a fallback message when the error property is missing", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ success: false }), { status: 500 }),
    );

    const { apiRequest } = await import("./api");
    const { ApiError } = await import("./apiError");

    const requestPromise = apiRequest(
      "/messages",
      { responseType: "json", validateData: isOkResponse },
      { method: "GET" },
    );

    await expect(requestPromise).rejects.toBeInstanceOf(ApiError);
    await expect(requestPromise).rejects.toMatchObject({
      status: 500,
      message: "Request failed with status 500",
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should use a fallback message when the error property is not a string", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ error: 123 }), { status: 500 }),
    );

    const { apiRequest } = await import("./api");
    const { ApiError } = await import("./apiError");

    const requestPromise = apiRequest(
      "/messages",
      { responseType: "json", validateData: isOkResponse },
      { method: "GET" },
    );

    await expect(requestPromise).rejects.toBeInstanceOf(ApiError);
    await expect(requestPromise).rejects.toMatchObject({
      status: 500,
      message: "Request failed with status 500",
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should use a fallback message when the error message is empty", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ error: "" }), { status: 400 }),
    );

    const { apiRequest } = await import("./api");
    const { ApiError } = await import("./apiError");

    const requestPromise = apiRequest(
      "/messages",
      { responseType: "json", validateData: isOkResponse },
      { method: "POST" },
    );

    await expect(requestPromise).rejects.toBeInstanceOf(ApiError);
    await expect(requestPromise).rejects.toMatchObject({
      status: 400,
      message: "Request failed with status 400",
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should use a fallback message when the error message contains only whitespace", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ error: "   " }), { status: 400 }),
    );

    const { apiRequest } = await import("./api");
    const { ApiError } = await import("./apiError");

    const requestPromise = apiRequest(
      "/messages",
      { responseType: "json", validateData: isOkResponse },
      { method: "POST" },
    );

    await expect(requestPromise).rejects.toBeInstanceOf(ApiError);
    await expect(requestPromise).rejects.toMatchObject({
      status: 400,
      message: "Request failed with status 400",
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should use a fallback message for malformed JSON error responses", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response("{invalid json}", { status: 500 }),
    );

    const { apiRequest } = await import("./api");
    const { ApiError } = await import("./apiError");

    const requestPromise = apiRequest(
      "/messages",
      { responseType: "json", validateData: isOkResponse },
      { method: "GET" },
    );

    await expect(requestPromise).rejects.toBeInstanceOf(ApiError);
    await expect(requestPromise).rejects.toMatchObject({
      status: 500,
      message: "Request failed with status 500",
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should use a fallback message for HTML error responses", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response("<html><body>502 Bad Gateway</body></html>", {
        status: 502,
        headers: {
          "Content-Type": "text/html",
        },
      }),
    );

    const { apiRequest } = await import("./api");
    const { ApiError } = await import("./apiError");

    const requestPromise = apiRequest(
      "/messages",
      { responseType: "json", validateData: isOkResponse },
      { method: "GET" },
    );

    await expect(requestPromise).rejects.toBeInstanceOf(ApiError);
    await expect(requestPromise).rejects.toMatchObject({
      status: 502,
      message: "Request failed with status 502",
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should use a fallback message for an empty error response body", async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 500 }));

    const { apiRequest } = await import("./api");
    const { ApiError } = await import("./apiError");

    const requestPromise = apiRequest(
      "/messages",
      { responseType: "json", validateData: isOkResponse },
      { method: "GET" },
    );

    await expect(requestPromise).rejects.toBeInstanceOf(ApiError);
    await expect(requestPromise).rejects.toMatchObject({
      status: 500,
      message: "Request failed with status 500",
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should use a fallback message when the JSON error body is null", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify(null), { status: 500 }),
    );

    const { apiRequest } = await import("./api");
    const { ApiError } = await import("./apiError");

    const requestPromise = apiRequest(
      "/messages",
      { responseType: "json", validateData: isOkResponse },
      { method: "GET" },
    );

    await expect(requestPromise).rejects.toBeInstanceOf(ApiError);
    await expect(requestPromise).rejects.toMatchObject({
      status: 500,
      message: "Request failed with status 500",
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should throw ApiNetworkError when fetch rejects with TypeError", async () => {
    const networkError = new TypeError("Failed to fetch");
    fetchMock.mockRejectedValueOnce(networkError);

    const { apiRequest } = await import("./api");
    const { ApiNetworkError } = await import("./apiError");

    const requestPromise = apiRequest(
      "/health",
      { responseType: "json", validateData: isOkResponse },
      { method: "GET" },
    );

    await expect(requestPromise).rejects.toBeInstanceOf(ApiNetworkError);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should provide a consistent network error message", async () => {
    const networkError = new TypeError("Failed to fetch");
    fetchMock.mockRejectedValueOnce(networkError);

    const { apiRequest } = await import("./api");
    const { ApiNetworkError } = await import("./apiError");

    const requestPromise = apiRequest(
      "/health",
      { responseType: "json", validateData: isOkResponse },
      { method: "GET" },
    );

    await expect(requestPromise).rejects.toBeInstanceOf(ApiNetworkError);
    await expect(requestPromise).rejects.toMatchObject({
      message: "Network request failed",
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should preserve the ApiNetworkError name", async () => {
    const networkError = new TypeError("Failed to fetch");
    fetchMock.mockRejectedValueOnce(networkError);

    const { apiRequest } = await import("./api");
    const { ApiNetworkError } = await import("./apiError");

    const requestPromise = apiRequest(
      "/health",
      { responseType: "json", validateData: isOkResponse },
      { method: "GET" },
    );

    await expect(requestPromise).rejects.toBeInstanceOf(ApiNetworkError);
    await expect(requestPromise).rejects.toHaveProperty(
      "name",
      "ApiNetworkError",
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should preserve the original network error as its cause", async () => {
    const networkError = new TypeError("Failed to fetch");
    fetchMock.mockRejectedValueOnce(networkError);

    const { apiRequest } = await import("./api");

    let caughtError: unknown;

    try {
      await apiRequest(
        "/health",
        { responseType: "json", validateData: isOkResponse },
        { method: "GET" },
      );
    } catch (error) {
      caughtError = error;
    }

    expect(caughtError).toBeInstanceOf(Error);
    expect((caughtError as { cause?: unknown }).cause).toBe(networkError);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should not classify a network error as ApiError", async () => {
    const networkError = new TypeError("Failed to fetch");
    fetchMock.mockRejectedValueOnce(networkError);

    const { apiRequest } = await import("./api");
    const { ApiError } = await import("./apiError");

    const requestPromise = apiRequest(
      "/health",
      { responseType: "json", validateData: isOkResponse },
      { method: "GET" },
    );

    await expect(requestPromise).rejects.not.toBeInstanceOf(ApiError);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should not assign an HTTP status to a network error", async () => {
    const networkError = new TypeError("Failed to fetch");
    fetchMock.mockRejectedValueOnce(networkError);

    const { apiRequest } = await import("./api");

    const requestPromise = apiRequest(
      "/health",
      { responseType: "json", validateData: isOkResponse },
      { method: "GET" },
    );

    await expect(requestPromise).rejects.not.toHaveProperty("status");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should propagate the original AbortError", async () => {
    const controller = new AbortController();
    controller.abort();
    const abortError = controller.signal.reason;
    fetchMock.mockRejectedValueOnce(abortError);

    const { apiRequest } = await import("./api");

    const requestPromise = apiRequest(
      "/health",
      { responseType: "json", validateData: isOkResponse },
      { method: "GET", signal: controller.signal },
    );

    await expect(requestPromise).rejects.toBe(abortError);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should preserve a custom Error abort reason", async () => {
    const controller = new AbortController();
    const abortReason = new Error("Request cancelled by user");
    controller.abort(abortReason);
    fetchMock.mockRejectedValueOnce(abortReason);

    const { apiRequest } = await import("./api");

    const requestPromise = apiRequest(
      "/health",
      { responseType: "json", validateData: isOkResponse },
      { method: "GET", signal: controller.signal },
    );

    await expect(requestPromise).rejects.toBe(abortReason);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should not wrap a TypeError abort reason in ApiNetworkError", async () => {
    const controller = new AbortController();
    const abortReason = new TypeError("Custom abort reason");
    controller.abort(abortReason);
    fetchMock.mockRejectedValueOnce(abortReason);

    const { apiRequest } = await import("./api");
    const { ApiNetworkError } = await import("./apiError");

    const requestPromise = apiRequest(
      "/health",
      { responseType: "json", validateData: isOkResponse },
      { method: "GET", signal: controller.signal },
    );

    await expect(requestPromise).rejects.toBe(abortReason);
    await expect(requestPromise).rejects.not.toBeInstanceOf(ApiNetworkError);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should classify TypeError as ApiNetworkError when the signal is not aborted", async () => {
    const controller = new AbortController();
    expect(controller.signal.aborted).toBe(false);

    const networkError = new TypeError("Failed to fetch");
    fetchMock.mockRejectedValueOnce(networkError);

    const { apiRequest } = await import("./api");
    const { ApiNetworkError } = await import("./apiError");

    const requestPromise = apiRequest(
      "/health",
      { responseType: "json", validateData: isOkResponse },
      { method: "GET", signal: controller.signal },
    );

    await expect(requestPromise).rejects.toBeInstanceOf(ApiNetworkError);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should propagate an unexpected Error without wrapping it", async () => {
    const unexpectedError = new Error("Unexpected boom");
    fetchMock.mockRejectedValueOnce(unexpectedError);

    const { apiRequest } = await import("./api");
    const { ApiError, ApiNetworkError } = await import("./apiError");

    const requestPromise = apiRequest(
      "/health",
      { responseType: "json", validateData: isOkResponse },
      { method: "GET" },
    );

    await expect(requestPromise).rejects.toBe(unexpectedError);
    await expect(requestPromise).rejects.not.toBeInstanceOf(ApiError);
    await expect(requestPromise).rejects.not.toBeInstanceOf(ApiNetworkError);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should propagate an unexpected RangeError without wrapping it", async () => {
    const rangeError = new RangeError("Out of range");
    fetchMock.mockRejectedValueOnce(rangeError);

    const { apiRequest } = await import("./api");
    const { ApiError, ApiNetworkError } = await import("./apiError");

    const requestPromise = apiRequest(
      "/health",
      { responseType: "json", validateData: isOkResponse },
      { method: "GET" },
    );

    await expect(requestPromise).rejects.toBe(rangeError);
    await expect(requestPromise).rejects.not.toBeInstanceOf(ApiError);
    await expect(requestPromise).rejects.not.toBeInstanceOf(ApiNetworkError);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should propagate a non-Error rejection value", async () => {
    const rejectionValue = "Unexpected failure";
    fetchMock.mockRejectedValueOnce(rejectionValue);

    const { apiRequest } = await import("./api");

    const requestPromise = apiRequest(
      "/health",
      { responseType: "json", validateData: isOkResponse },
      { method: "GET" },
    );

    await expect(requestPromise).rejects.toBe(rejectionValue);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
