import { apiGet } from "@/lib/api";
import { isApiSuccessResponseOf } from "@/lib/apiGuards";
import type { ApiSuccessResponse } from "../lib/apiTypes";

export interface HealthData {
  status: string;
  service: string;
}

export type HealthResponse = ApiSuccessResponse<HealthData>;

export function isHealthData(value: unknown): value is HealthData {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  return (
    "status" in value &&
    typeof value.status === "string" &&
    "service" in value &&
    typeof value.service === "string"
  );
}

export function isHealthResponse(value: unknown): value is HealthResponse {
  return isApiSuccessResponseOf(value, isHealthData);
}

export function getHealth(): Promise<HealthResponse> {
  return apiGet("/health", {
    responseType: "json",
    validateData: isHealthResponse,
  });
}
