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
import { tkStatus, tkPrio } from "./enums.js";
import { users } from "./identity.js";

export const supportTickets = pgTable(
  "support_tickets",
  {
    id: pk(),
    userId: fk("user_id", () => users.id).notNull(),
    category: varchar("category", { length: 40 }).notNull(),
    subject: varchar("subject", { length: 120 }).notNull(),
    status: tkStatus("status").notNull().default("OPEN"),
    priority: tkPrio("priority").notNull().default("NORMAL"),
    assignedTo: fk("assigned_to", () => users.id, "set null"),
    createdAt: ts("created_at"),
    updatedAt: ts("updated_at"),
  },
  (t) => [
    index("tickets_user_idx").on(t.userId),
    index("tickets_status_idx").on(t.status, t.priority),
  ],
);

export const supportMessages = pgTable(
  "support_messages",
  {
    id: pk(),
    ticketId: fk("ticket_id", () => supportTickets.id, "cascade").notNull(),
    senderId: fk("sender_id", () => users.id).notNull(),
    body: text("body").notNull(),
    internal: boolean("internal").notNull().default(false),
    createdAt: ts("created_at"),
  },
  (t) => [index("support_msgs_idx").on(t.ticketId, t.createdAt)],
);

export const helpArticles = pgTable("help_articles", {
  id: pk(),
  slug: varchar("slug", { length: 80 }).notNull().unique(),
  title: varchar("title", { length: 120 }).notNull(),
  body: text("body").notNull(),
  published: boolean("published").notNull().default(false),
  createdAt: ts("created_at"),
  updatedAt: ts("updated_at"),
});

export const announcements = pgTable("announcements", {
  id: pk(),
  title: varchar("title", { length: 120 }).notNull(),
  body: text("body").notNull(),
  startsAt: tz("starts_at").notNull(),
  endsAt: tz("ends_at"),
  createdBy: fk("created_by", () => users.id, "set null"),
  createdAt: ts("created_at"),
});

export const settings = pgTable("settings", {
  key: varchar("key", { length: 60 }).primaryKey(),
  value: jsonb("value").notNull(),
  updatedBy: fk("updated_by", () => users.id, "set null"),
  updatedAt: ts("updated_at"),
});

export const auditLogs = pgTable(
  "audit_logs",
  {
    id: pk(),
    actorId: fk("actor_id", () => users.id, "set null"),
    action: varchar("action", { length: 60 }).notNull(),
    entityType: varchar("entity_type", { length: 40 }).notNull(),
    entityId: uuid("entity_id"),
    meta: jsonb("meta"),
    ip: varchar("ip", { length: 45 }),
    createdAt: ts("created_at"),
  },
  (t) => [
    index("audit_entity_idx").on(t.entityType, t.entityId),
    index("audit_actor_idx").on(t.actorId, t.createdAt),
  ],
);
