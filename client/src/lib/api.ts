import { buildApiUrl } from "./apiConfig";
import { ApiError, ApiNetworkError } from "./apiError";

function buildRequestHeaders(customHeaders?: HeadersInit): Headers {
  const headers = new Headers(customHeaders);

  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }

  return headers;
}

async function parseJsonResponse(response: Response): Promise<unknown> {
  try {
    const data: unknown = await response.json();
    return data;
  } catch (error: unknown) {
    if (error instanceof SyntaxError) {
      throw new ApiError("Invalid JSON response", response.status);
    }

    throw error;
  }
}

async function extractErrorMessage(response: Response): Promise<string> {
  const fallbackMessage = `Request failed with status ${response.status}`;

  try {
    const errorBody: unknown = await response.json();

    if (
      typeof errorBody === "object" &&
      errorBody !== null &&
      "error" in errorBody &&
      typeof errorBody.error === "string" &&
      errorBody.error.trim().length > 0
    ) {
      return errorBody.error;
    }

    return fallbackMessage;
  } catch (error: unknown) {
    if (error instanceof SyntaxError) {
      return fallbackMessage;
    }

    throw error;
  }
}

export async function apiRequest<T>(
  endpointPath: string,
  options?: RequestInit,
): Promise<T> {
  const url = buildApiUrl(endpointPath);
  const headers = buildRequestHeaders(options?.headers);
  let response: Response;

  try {
    response = await fetch(url, {
      ...options,
      headers,
    });
  } catch (error: unknown) {
    if (options?.signal?.aborted) {
      throw error;
    }

    if (error instanceof TypeError) {
      throw new ApiNetworkError("Network request failed", error);
    }

    throw error;
  }

  if (!response.ok) {
    const message = await extractErrorMessage(response);
    throw new ApiError(message, response.status);
  }

  if (response.status === 204 || response.status === 205) {
    return undefined as T;
  }

  const data: unknown = await parseJsonResponse(response);
  return data as T;
}

export type ApiRequestOptions = Omit<RequestInit, "method" | "body">;

function buildJsonRequestOptions(
  body: unknown,
  options?: ApiRequestOptions,
): RequestInit {
  const headers = new Headers(options?.headers);

  if (body === undefined) {
    return {
      ...options,
      headers,
      body: undefined,
    };
  }

  const serializedBody = JSON.stringify(body);

  if (serializedBody === undefined) {
    throw new TypeError("Failed to serialize request body to JSON");
  }

  headers.set("Content-Type", "application/json");

  return {
    ...options,
    headers,
    body: serializedBody,
  };
}

export function apiGet<T>(
  endpointPath: string,
  options?: ApiRequestOptions,
): Promise<T> {
  return apiRequest<T>(endpointPath, {
    ...options,
    method: "GET",
    body: undefined,
  });
}

export function apiPost<TResponse, TBody = unknown>(
  endpointPath: string,
  body?: TBody,
  options?: ApiRequestOptions,
): Promise<TResponse> {
  return apiRequest<TResponse>(endpointPath, {
    ...buildJsonRequestOptions(body, options),
    method: "POST",
  });
}

export function apiPatch<TResponse, TBody = unknown>(
  endpointPath: string,
  body?: TBody,
  options?: ApiRequestOptions,
): Promise<TResponse> {
  return apiRequest<TResponse>(endpointPath, {
    ...buildJsonRequestOptions(body, options),
    method: "PATCH",
  });
}

export function apiDelete<T>(
  endpointPath: string,
  options?: ApiRequestOptions,
): Promise<T> {
  return apiRequest<T>(endpointPath, {
    ...options,
    method: "DELETE",
    body: undefined,
  });
}
