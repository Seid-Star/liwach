import {
  pgTable,
  uuid,
  varchar,
  text,
  integer,
  jsonb,
  primaryKey,
  index,
  uniqueIndex,
  check,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { pk, ts, tz, fk } from "./_h.js";
import { swapStatus, swapAction, exStatus, resStatus } from "./enums.js";
import { users } from "./identity.js";
import { items } from "./catalog.js";

export const swapRequests = pgTable(
  "swap_requests",
  {
    id: pk(),
    requesterId: fk("requester_id", () => users.id).notNull(),
    recipientId: fk("recipient_id", () => users.id).notNull(),
    offeredItemId: fk("offered_item_id", () => items.id).notNull(),
    requestedItemId: fk("requested_item_id", () => items.id).notNull(),
    message: text("message"),
    status: swapStatus("status").notNull().default("PENDING"),
    awaitingUserId: fk("awaiting_user_id", () => users.id),
    expiresAt: tz("expires_at"),
    createdAt: ts("created_at"),
    updatedAt: ts("updated_at"),
  },
  (t) => [
    index("swaps_recipient_idx").on(t.recipientId, t.status),
    index("swaps_requester_idx").on(t.requesterId, t.status),
    index("swaps_requested_item_idx").on(t.requestedItemId),
    check("swaps_diff_ck", sql`${t.requesterId} <> ${t.recipientId}`),
  ],
);

export const swapRequestEvents = pgTable(
  "swap_request_events",
  {
    id: pk(),
    swapId: fk("swap_id", () => swapRequests.id, "cascade").notNull(),
    actorId: fk("actor_id", () => users.id).notNull(),
    action: swapAction("action").notNull(),
    offeredItemId: fk("offered_item_id", () => items.id),
    requestedItemId: fk("requested_item_id", () => items.id),
    message: text("message"),
    createdAt: ts("created_at"),
  },
  (t) => [index("swap_events_swap_idx").on(t.swapId, t.createdAt)],
);

export const exchanges = pgTable(
  "exchanges",
  {
    id: pk(),
    swapId: fk("swap_id", () => swapRequests.id)
      .notNull()
      .unique(),
    status: exStatus("status").notNull().default("AGREED"),
    scheduledAt: tz("scheduled_at"),
    place: text("place"),
    proposedBy: fk("proposed_by", () => users.id),
    scheduleAcceptedAt: tz("schedule_accepted_at"),
    completedAt: tz("completed_at"),
    createdAt: ts("created_at"),
    updatedAt: ts("updated_at"),
  },
  (t) => [index("exchanges_status_idx").on(t.status)],
);

export const exchangeItems = pgTable(
  "exchange_items",
  {
    exchangeId: fk("exchange_id", () => exchanges.id, "cascade").notNull(),
    itemId: fk("item_id", () => items.id).notNull(),
    ownerId: fk("owner_id", () => users.id).notNull(),
  },
  (t) => [primaryKey({ columns: [t.exchangeId, t.itemId] })],
);

export const exchangeConfirmations = pgTable(
  "exchange_confirmations",
  {
    exchangeId: fk("exchange_id", () => exchanges.id, "cascade").notNull(),
    userId: fk("user_id", () => users.id).notNull(),
    confirmedAt: ts("confirmed_at"),
    evidenceKey: text("evidence_key"),
  },
  (t) => [primaryKey({ columns: [t.exchangeId, t.userId] })],
);

export const exchangeEvents = pgTable(
  "exchange_events",
  {
    id: pk(),
    exchangeId: fk("exchange_id", () => exchanges.id, "cascade").notNull(),
    actorId: fk("actor_id", () => users.id),
    fromStatus: exStatus("from_status"),
    toStatus: exStatus("to_status").notNull(),
    note: text("note"),
    createdAt: ts("created_at"),
  },
  (t) => [index("ex_events_ex_idx").on(t.exchangeId, t.createdAt)],
);

export const reservations = pgTable(
  "reservations",
  {
    id: pk(),
    itemId: fk("item_id", () => items.id).notNull(),
    exchangeId: fk("exchange_id", () => exchanges.id, "cascade").notNull(),
    status: resStatus("status").notNull().default("ACTIVE"),
    createdAt: ts("created_at"),
    releasedAt: tz("released_at"),
  },
  (t) => [
    uniqueIndex("res_one_active_uq")
      .on(t.itemId)
      .where(sql`${t.status} = 'ACTIVE'`),
  ],
);

export const idempotencyKeys = pgTable(
  "idempotency_keys",
  {
    userId: fk("user_id", () => users.id, "cascade").notNull(),
    key: varchar("key", { length: 80 }).notNull(),
    route: varchar("route", { length: 120 }).notNull(),
    httpStatus: integer("http_status"),
    response: jsonb("response"),
    createdAt: ts("created_at"),
  },
  (t) => [primaryKey({ columns: [t.userId, t.key] })],
);
