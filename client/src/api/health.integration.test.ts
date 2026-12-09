import { describe, it, expect } from "vitest";
import { getHealth } from "./health.api";

describe("Health API Integration", () => {
  it("should return a validated health response", async () => {
    const response = await getHealth();

    expect(response.success).toBe(true);
    expect(response.data.status).toBe("ok");
    expect(response.data.service).toBe("chatspace-api");
  });
});
