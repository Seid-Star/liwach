import { describe, expect, it } from "vitest";
import {
  listNotificationsSchema,
  notificationIdSchema,
  updateNotificationPreferencesSchema,
} from "./notifications.schemas.js";

describe("notification schemas", () => {
  it("accepts a valid unread query", () => {
    expect(
      listNotificationsSchema.safeParse({ unread: "true" }).success,
    ).toBe(true);
  });

  it("rejects an invalid unread query", () => {
    expect(
      listNotificationsSchema.safeParse({ unread: "yes" }).success,
    ).toBe(false);
  });

  it("accepts a valid notification UUID", () => {
    expect(
      notificationIdSchema.safeParse({
        id: "550e8400-e29b-41d4-a716-446655440000",
      }).success,
    ).toBe(true);
  });

  it("rejects an invalid notification UUID", () => {
    expect(
      notificationIdSchema.safeParse({ id: "invalid-id" }).success,
    ).toBe(false);
  });

  it("accepts valid notification preferences", () => {
    expect(
      updateNotificationPreferencesSchema.safeParse({
        email: true,
      }).success,
    ).toBe(true);
  });

  it("rejects empty notification preferences", () => {
    expect(
      updateNotificationPreferencesSchema.safeParse({}).success,
    ).toBe(false);
  });
});