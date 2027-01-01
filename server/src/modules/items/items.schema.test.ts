import { describe, expect, it } from "vitest";
import { createItemSchema } from "./items.schema.js";

describe("items schema", () => {
  it("accepts a valid item", () => {
    expect(
      createItemSchema.safeParse({
        categoryId: "550e8400-e29b-41d4-a716-446655440000",
        title: "Laptop",
      }).success,
    ).toBe(true);
  });

  it("rejects an empty title", () => {
    expect(
      createItemSchema.safeParse({
        categoryId: "550e8400-e29b-41d4-a716-446655440000",
        title: "",
      }).success,
    ).toBe(false);
  });

  it("rejects an invalid category UUID", () => {
    expect(
      createItemSchema.safeParse({
        categoryId: "invalid-id",
        title: "Laptop",
      }).success,
    ).toBe(false);
  });

  it("rejects valueMax below valueMin", () => {
    expect(
      createItemSchema.safeParse({
        categoryId: "550e8400-e29b-41d4-a716-446655440000",
        title: "Laptop",
        valueMin: 500,
        valueMax: 200,
      }).success,
    ).toBe(false);
  });
});
