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
import { swapRequests, exchanges } from "./exchange.js";

export const conversations = pgTable(
  "conversations",
  {
    id: pk(),
    swapId: fk("swap_id", () => swapRequests.id, "cascade").unique(),
    exchangeId: fk("exchange_id", () => exchanges.id, "cascade").unique(),
    createdAt: ts("created_at"),
  },
  (t) => [
    check(
      "conv_ref_ck",
      sql`${t.swapId} is not null or ${t.exchangeId} is not null`,
    ),
  ],
);

export const conversationMembers = pgTable(
  "conversation_members",
  {
    conversationId: fk(
      "conversation_id",
      () => conversations.id,
      "cascade",
    ).notNull(),
    userId: fk("user_id", () => users.id, "cascade").notNull(),
    lastReadAt: tz("last_read_at"),
  },
  (t) => [primaryKey({ columns: [t.conversationId, t.userId] })],
);

export const messages = pgTable(
  "messages",
  {
    id: pk(),
    conversationId: fk(
      "conversation_id",
      () => conversations.id,
      "cascade",
    ).notNull(),
    senderId: fk("sender_id", () => users.id).notNull(),
    clientId: varchar("client_id", { length: 40 }).notNull(),
    body: text("body"),
    imageKey: text("image_key"),
    createdAt: ts("created_at"),
  },
  (t) => [
    uniqueIndex("messages_client_uq").on(t.senderId, t.clientId),
    index("messages_conv_idx").on(t.conversationId, t.createdAt),
    check(
      "messages_content_ck",
      sql`${t.body} is not null or ${t.imageKey} is not null`,
    ),
  ],
);
