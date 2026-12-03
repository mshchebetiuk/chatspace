import { buildApiUrl } from "./apiConfig";
import { ApiError } from "./apiError";

export async function apiRequest<T>(
  endpointPath: string,
  options?: RequestInit,
): Promise<T> {
  const url = buildApiUrl(endpointPath);
  const response = await fetch(url, options);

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
