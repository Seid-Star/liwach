
import { and, desc, eq, isNull } from "drizzle-orm";
import { db } from "../../database/db.js";
import {
  notifications,
  notificationPrefs,
} from "../../database/schema/notify.js";

// Input required when creating a notification.
export interface NotifyInput {
  userId: string;
  type: string;
  title: string;
  body?: string;
  refType?: string;
  refId?: string;
}

// Create a notification for a user.
export async function notify(input: NotifyInput) {
  const [notification] = await db
    .insert(notifications)
    .values({
      userId: input.userId,
      type: input.type,
      title: input.title,
      body: input.body,
      refType: input.refType,
      refId: input.refId,
    })
    .returning();

  return notification;
}

// Retrieve notifications belonging to one user.
// Set unreadOnly to true to retrieve unread notifications only.
export async function listNotifications(
  userId: string,
  unreadOnly = false,
) {
  if (unreadOnly) {
    return db
      .select()
      .from(notifications)
      .where(
        and(
          eq(notifications.userId, userId),
          isNull(notifications.readAt),
        ),
      )
      .orderBy(desc(notifications.createdAt));
  }

  return db
    .select()
    .from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt));
}

// Mark a notification as read.
// The user can only mark their own notification as read.
export async function markNotificationRead(
  userId: string,
  notificationId: string,
) {
  const [notification] = await db
    .update(notifications)
    .set({ readAt: new Date() })
    .where(
      and(
        eq(notifications.id, notificationId),
        eq(notifications.userId, userId),
        isNull(notifications.readAt),
      ),
    )
    .returning();

  return notification ?? null;
}
