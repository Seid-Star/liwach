import { describe, expect, it } from "vitest";
import {
  createReportSchema,
  reportIdParamsSchema,
} from "./reports.schemas.js";

describe("reports schemas", () => {
  it("accepts a valid report", () => {
    expect(
      createReportSchema.safeParse({
        targetType: "USER",
        targetId: "550e8400-e29b-41d4-a716-446655440000",
        category: "SPAM",
        explanation: "This account is sending spam.",
      }).success,
    ).toBe(true);
  });

  it("rejects an invalid report category", () => {
    expect(
      createReportSchema.safeParse({
        targetType: "USER",
        targetId: "550e8400-e29b-41d4-a716-446655440000",
        category: "UNKNOWN",
        explanation: "This account is sending spam.",
      }).success,
    ).toBe(false);
  });

  it("rejects an invalid report ID", () => {
    expect(
      reportIdParamsSchema.safeParse({ id: "bad-id" }).success,
    ).toBe(false);
  });
});