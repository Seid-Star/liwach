import { describe, expect, it } from "vitest";
import { blockUserParamsSchema } from "./blocks.schemas.js";

describe("blocks schemas", () => {
  it("accepts a valid user UUID", () => {
    expect(
      blockUserParamsSchema.safeParse({
        userId: "550e8400-e29b-41d4-a716-446655440000",
      }).success,
    ).toBe(true);
  });

  it("rejects an invalid user UUID", () => {
    expect(
      blockUserParamsSchema.safeParse({ userId: "bad-id" }).success,
    ).toBe(false);
  });
});