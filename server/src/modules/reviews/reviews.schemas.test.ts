import { describe, expect, it } from "vitest";
import {
  createReviewSchema,
  exchangeIdParamsSchema,
  profileUserIdParamsSchema,
} from "./reviews.schemas.js";

describe("reviews schemas", () => {
  it("accepts a valid review", () => {
    expect(
      createReviewSchema.safeParse({
        rating: 5,
        comment: "Excellent exchange",
      }).success,
    ).toBe(true);
  });

  it("rejects a rating outside 1 to 5", () => {
    expect(
      createReviewSchema.safeParse({
        rating: 6,
        comment: "Excellent exchange",
      }).success,
    ).toBe(false);
  });

  it("accepts a valid exchange UUID", () => {
    expect(
      exchangeIdParamsSchema.safeParse({
        id: "550e8400-e29b-41d4-a716-446655440000",
      }).success,
    ).toBe(true);
  });

  it("accepts a valid profile user UUID", () => {
    expect(
      profileUserIdParamsSchema.safeParse({
        userId: "550e8400-e29b-41d4-a716-446655440000",
      }).success,
    ).toBe(true);
  });
});