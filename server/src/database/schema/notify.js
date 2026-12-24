import {
  pgTable,
  uuid,
  varchar,
  text,
  boolean,
  jsonb,
  smallint,
  primaryKey,
  index,
  uniqueIndex,
  check,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { pk, ts, tz, fk } from "./_h.js";
import { users } from "./identity.js";

export const notifications = pgTable(
  "notifications",
  {
    id: pk(),
    userId: fk("user_id", () => users.id, "cascade").notNull(),
    type: varchar("type", { length: 40 }).notNull(),
    title: varchar("title", { length: 120 }).notNull(),
    body: text("body"),
    refType: varchar("ref_type", { length: 30 }),
    refId: uuid("ref_id"),
    readAt: tz("read_at"),
    createdAt: ts("created_at"),
  },
  (t) => [index("notif_user_idx").on(t.userId, t.readAt, t.createdAt)],
);

export const notificationPrefs = pgTable(
  "notification_prefs",
  {
    userId: fk("user_id", () => users.id, "cascade").notNull(),
    type: varchar("type", { length: 40 }).notNull(),
    inApp: boolean("in_app").notNull().default(true),
    email: boolean("email").notNull().default(false),
    push: boolean("push").notNull().default(false),
  },
  (t) => [primaryKey({ columns: [t.userId, t.type] })],
);
