import { buildApiUrl } from "./apiConfig";
import { ApiError } from "./apiError";

function buildRequestHeaders(customHeaders?: HeadersInit): Headers {
  const headers = new Headers(customHeaders);

  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }

  return headers;
}

export async function apiRequest<T>(
  endpointPath: string,
  options?: RequestInit,
): Promise<T> {
  const url = buildApiUrl(endpointPath);
  const response = await fetch(url, {
    ...options,
    headers: buildRequestHeaders(options?.headers),
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;

    try {
      const errorBody: unknown = await response.json();

      if (
        typeof errorBody === "object" &&
        errorBody !== null &&
        "error" in errorBody &&
        typeof errorBody.error === "string"
      ) {
        message = errorBody.error;
      }
    } catch {
      // If the response could not be parsed as JSON, we store the standard fallback message. =)
    }

    throw new ApiError(message, response.status);
  }

  const data: unknown = await response.json();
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
