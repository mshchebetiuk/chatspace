import { buildApiUrl } from "./apiConfig";
import { ApiError, ApiNetworkError } from "./apiError";
import type {
  ApiJsonResponseOptions,
  ApiVoidResponseOptions,
  ApiResponseOptions,
} from "./apiTypes";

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

async function executeRequest(
  endpointPath: string,
  options?: RequestInit,
): Promise<Response> {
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

  return response;
}

export function apiRequest<T>(
  endpointPath: string,
  responseOptions: ApiJsonResponseOptions<T>,
  options?: RequestInit,
): Promise<T>;

export async function apiRequest(
  endpointPath: string,
  responseOptions: ApiVoidResponseOptions,
  options?: RequestInit,
): Promise<void>;

export async function apiRequest<T>(
  endpointPath: string,
  responseOptions: ApiResponseOptions<T>,
  options?: RequestInit,
): Promise<T | void> {
  const response = await executeRequest(endpointPath, options);
  const isEmptyStatus = response.status === 204 || response.status === 205;

  if (responseOptions.responseType === "void") {
    if (!isEmptyStatus) {
      throw new ApiError(
        `Expected empty response (204 or 205), received status ${response.status}`,
        response.status,
      );
    }

    return undefined;
  }

  if (isEmptyStatus) {
    throw new ApiError(
      `Expected JSON response body, received empty status ${response.status}`,
      response.status,
    );
  }

  const data: unknown = await parseJsonResponse(response);

  if (!responseOptions.validateData(data)) {
    throw new ApiError("Response data failed validation", response.status);
  }

  return data;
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
  responseOptions: ApiJsonResponseOptions<T>,
  options?: ApiRequestOptions,
): Promise<T>;

export function apiGet(
  endpointPath: string,
  responseOptions: ApiVoidResponseOptions,
  options?: ApiRequestOptions,
): Promise<void>;

export function apiGet<T>(
  endpointPath: string,
  responseOptions: ApiResponseOptions<T>,
  options?: ApiRequestOptions,
): Promise<T | void> {
  const requestInit: RequestInit = {
    ...options,
    method: "GET",
    body: undefined,
  };

  if (responseOptions.responseType === "void") {
    return apiRequest(endpointPath, responseOptions, requestInit);
  }

  return apiRequest<T>(endpointPath, responseOptions, requestInit);
}

export function apiPost<TResponse, TBody = unknown>(
  endpointPath: string,
  responseOptions: ApiJsonResponseOptions<TResponse>,
  body?: TBody,
  options?: ApiRequestOptions,
): Promise<TResponse>;

export function apiPost<TBody = unknown>(
  endpointPath: string,
  responseOptions: ApiVoidResponseOptions,
  body?: TBody,
  options?: ApiRequestOptions,
): Promise<void>;

export async function apiPost<TResponse, TBody = unknown>(
  endpointPath: string,
  responseOptions: ApiResponseOptions<TResponse>,
  body?: TBody,
  options?: ApiRequestOptions,
): Promise<TResponse | void> {
  const requestInit: RequestInit = {
    ...buildJsonRequestOptions(body, options),
    method: "POST",
  };

  if (responseOptions.responseType === "void") {
    return apiRequest(endpointPath, responseOptions, requestInit);
  }

  return apiRequest<TResponse>(endpointPath, responseOptions, requestInit);
}

export function apiPatch<TResponse, TBody = unknown>(
  endpointPath: string,
  responseOptions: ApiJsonResponseOptions<TResponse>,
  body?: TBody,
  options?: ApiRequestOptions,
): Promise<TResponse>;

export function apiPatch<TBody = unknown>(
  endpointPath: string,
  responseOptions: ApiVoidResponseOptions,
  body?: TBody,
  options?: ApiRequestOptions,
): Promise<void>;

export async function apiPatch<TResponse, TBody = unknown>(
  endpointPath: string,
  responseOptions: ApiResponseOptions<TResponse>,
  body?: TBody,
  options?: ApiRequestOptions,
): Promise<TResponse | void> {
  const requestInit: RequestInit = {
    ...buildJsonRequestOptions(body, options),
    method: "PATCH",
  };

  if (responseOptions.responseType === "void") {
    return apiRequest(endpointPath, responseOptions, requestInit);
  }

  return apiRequest<TResponse>(endpointPath, responseOptions, requestInit);
}

export function apiDelete<T>(
  endpointPath: string,
  responseOptions: ApiJsonResponseOptions<T>,
  options?: ApiRequestOptions,
): Promise<T>;

export function apiDelete(
  endpointPath: string,
  responseOptions: ApiVoidResponseOptions,
  options?: ApiRequestOptions,
): Promise<void>;

export async function apiDelete<T>(
  endpointPath: string,
  responseOptions: ApiResponseOptions<T>,
  options?: ApiRequestOptions,
): Promise<T | void> {
  const requestInit: RequestInit = {
    ...options,
    method: "DELETE",
    body: undefined,
  };

  if (responseOptions.responseType === "void") {
    return apiRequest(endpointPath, responseOptions, requestInit);
  }

  return apiRequest<T>(endpointPath, responseOptions, requestInit);
}
