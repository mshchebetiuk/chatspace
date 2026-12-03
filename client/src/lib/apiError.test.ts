import { describe, it, expect } from "vitest";
import { ApiError } from "./apiError";

describe("ApiError", () => {
  it("should preserve the provided error message", () => {
    const error = new ApiError("Access denied", 403);
    expect(error.message).toBe("Access denied");
  });

  it("should preserve the HTTP status code", () => {
    const error = new ApiError("Not found", 404);
    expect(error.status).toBe(404);
  });

  it("should have the correct error name", () => {
    const error = new ApiError("Internal server error", 500);
    expect(error.name).toBe("ApiError");
  });

  it("should be an instance of ApiError", () => {
    const error = new ApiError("Bad request", 400);
    expect(error).toBeInstanceOf(ApiError);
  });

  it("should be an instance of Error", () => {
    const error = new ApiError("Unauthorized", 401);
    expect(error).toBeInstanceOf(Error);
  });

  it("should contain a stack trace", () => {
    const error = new ApiError("Service unavailable", 503);
    expect(typeof error.stack).toBe("string");
  });

  it("should be throwable as an ApiError", () => {
    expect(() => {
      throw new ApiError("Conflict", 409);
    }).toThrow(ApiError);
  });
});
