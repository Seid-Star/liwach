import { z } from "zod";

// Query validation for GET /notifications
export const listNotificationsSchema = z.object({
  unread: z.enum(["true", "false"]).optional(),
});

// URL parameter validation for POST /notifications/:id/read
export const notificationIdSchema = z.object({
  id: z.string().uuid(),
});

// Validation for PATCH /users/me/notification-preferences
export const updateNotificationPreferencesSchema = z
  .object({
    inApp: z.boolean().optional(),
    email: z.boolean().optional(),
    push: z.boolean().optional(),
  })
  .refine(
    (preferences) =>
      preferences.inApp !== undefined ||
      preferences.email !== undefined ||
      preferences.push !== undefined,
    {
      message: "At least one notification preference must be provided",
    },
  );