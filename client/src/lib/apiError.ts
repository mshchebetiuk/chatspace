export class ApiError extends Error {
  public readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export class ApiNetworkError extends Error {
  constructor(message: string, cause?: unknown) {
    super(message, { cause });
    this.name = "ApiNetworkError";
  }
}

export type NormalizedApiError =
  | {
      kind: "http";
      message: string;
      status: number;
    }
  | {
      kind: "network";
      message: string;
    }
  | {
      kind: "aborted";
      message: string;
    }
  | {
      kind: "unknown";
      message: string;
    };

export function normalizeApiError(error: unknown): NormalizedApiError {
  if (error instanceof ApiError) {
    return {
      kind: "http",
      message: error.message,
      status: error.status,
    };
  }

  if (error instanceof ApiNetworkError) {
    return {
      kind: "network",
      message: error.message,
    };
  }

  if (error instanceof DOMException && error.name === "AbortError") {
    return {
      kind: "aborted",
      message: "Request cancelled",
    };
  }

  if (error instanceof Error) {
    return {
      kind: "unknown",
      message: error.message,
    };
  }

  return {
    kind: "unknown",
    message: "Unknown error",
  };
}
