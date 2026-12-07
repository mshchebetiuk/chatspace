import type {
  ApiSuccessResponse,
  ApiErrorResponse,
  TypeGuard,
} from "./apiTypes";

export function isApiSuccessResponse(
  value: unknown,
): value is ApiSuccessResponse<unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  if (!("success" in value) || value.success !== true) {
    return false;
  }

  if (!("data" in value)) {
    return false;
  }

  if ("message" in value && value.message !== undefined) {
    return typeof value.message === "string";
  }

  return true;
}

export function isApiErrorResponse(value: unknown): value is ApiErrorResponse {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  if (!("success" in value) || value.success !== false) {
    return false;
  }

  if (!("error" in value)) {
    return false;
  }

  return typeof value.error === "string";
}

export function isApiSuccessResponseOf<T>(
  value: unknown,
  validateData: TypeGuard<T>,
): value is ApiSuccessResponse<T> {
  if (!isApiSuccessResponse(value)) {
    return false;
  }

  return validateData(value.data);
}
