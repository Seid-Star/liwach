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
import {
  repCat,
  repStatus,
  modAction,
  disStatus,
  disKind,
  appStatus,
} from "./enums.js";
import { users } from "./identity.js";
import { items } from "./catalog.js";
import { exchanges } from "./exchange.js";
import { messages } from "./messaging.js";

export const blocks = pgTable(
  "blocks",
  {
    blockerId: fk("blocker_id", () => users.id, "cascade").notNull(),
    blockedId: fk("blocked_id", () => users.id, "cascade").notNull(),
    createdAt: ts("created_at"),
  },
  (t) => [
    primaryKey({ columns: [t.blockerId, t.blockedId] }),
    check("blocks_diff_ck", sql`${t.blockerId} <> ${t.blockedId}`),
  ],
);

export const reports = pgTable(
  "reports",
  {
    id: pk(),
    reporterId: fk("reporter_id", () => users.id).notNull(),
    reportedUserId: fk("reported_user_id", () => users.id),
    itemId: fk("item_id", () => items.id),
    messageId: fk("message_id", () => messages.id),
    category: repCat("category").notNull(),
    explanation: text("explanation").notNull(),
    status: repStatus("status").notNull().default("OPEN"),
    assignedTo: fk("assigned_to", () => users.id, "set null"),
    resolution: text("resolution"),
    createdAt: ts("created_at"),
    resolvedAt: tz("resolved_at"),
  },
  (t) => [
    index("reports_status_idx").on(t.status, t.createdAt),
    check(
      "reports_one_target_ck",
      sql`num_nonnulls(${t.reportedUserId}, ${t.itemId}, ${t.messageId}) = 1`,
    ),
  ],
);

export const reportEvidence = pgTable("report_evidence", {
  id: pk(),
  reportId: fk("report_id", () => reports.id, "cascade").notNull(),
  key: text("key").notNull(),
  createdAt: ts("created_at"),
});

export const moderationActions = pgTable(
  "moderation_actions",
  {
    id: pk(),
    actorId: fk("actor_id", () => users.id).notNull(),
    action: modAction("action").notNull(),
    userId: fk("user_id", () => users.id),
    itemId: fk("item_id", () => items.id),
    reportId: fk("report_id", () => reports.id, "set null"),
    reason: text("reason").notNull(),
    createdAt: ts("created_at"),
  },
  (t) => [
    check("mod_target_ck", sql`num_nonnulls(${t.userId}, ${t.itemId}) >= 1`),
  ],
);

export const reviews = pgTable(
  "reviews",
  {
    id: pk(),
    exchangeId: fk("exchange_id", () => exchanges.id).notNull(),
    reviewerId: fk("reviewer_id", () => users.id).notNull(),
    revieweeId: fk("reviewee_id", () => users.id).notNull(),
    rating: smallint("rating").notNull(),
    comment: text("comment"),
    createdAt: ts("created_at"),
  },
  (t) => [
    uniqueIndex("reviews_once_uq").on(t.exchangeId, t.reviewerId),
    index("reviews_reviewee_idx").on(t.revieweeId),
    check("reviews_rating_ck", sql`${t.rating} between 1 and 5`),
    check("reviews_diff_ck", sql`${t.reviewerId} <> ${t.revieweeId}`),
  ],
);

export const disputes = pgTable(
  "disputes",
  {
    id: pk(),
    exchangeId: fk("exchange_id", () => exchanges.id).notNull(),
    openedBy: fk("opened_by", () => users.id).notNull(),
    reason: text("reason").notNull(),
    status: disStatus("status").notNull().default("OPEN"),
    assignedTo: fk("assigned_to", () => users.id, "set null"),
    outcome: text("outcome"),
    createdAt: ts("created_at"),
    closedAt: tz("closed_at"),
  },
  (t) => [
    index("disputes_status_idx").on(t.status),
    index("disputes_exchange_idx").on(t.exchangeId),
  ],
);

export const disputeEvents = pgTable(
  "dispute_events",
  {
    id: pk(),
    disputeId: fk("dispute_id", () => disputes.id, "cascade").notNull(),
    actorId: fk("actor_id", () => users.id).notNull(),
    kind: disKind("kind").notNull(),
    body: text("body").notNull(),
    internal: boolean("internal").notNull().default(false),
    createdAt: ts("created_at"),
  },
  (t) => [index("dispute_events_idx").on(t.disputeId, t.createdAt)],
);

export const disputeEvidence = pgTable("dispute_evidence", {
  id: pk(),
  disputeId: fk("dispute_id", () => disputes.id, "cascade").notNull(),
  uploadedBy: fk("uploaded_by", () => users.id).notNull(),
  key: text("key").notNull(),
  createdAt: ts("created_at"),
});

export const appeals = pgTable(
  "appeals",
  {
    id: pk(),
    userId: fk("user_id", () => users.id).notNull(),
    disputeId: fk("dispute_id", () => disputes.id),
    actionId: fk("action_id", () => moderationActions.id),
    reason: text("reason").notNull(),
    status: appStatus("status").notNull().default("PENDING"),
    decidedBy: fk("decided_by", () => users.id, "set null"),
    createdAt: ts("created_at"),
    decidedAt: tz("decided_at"),
  },
  (t) => [
    check(
      "appeals_one_target_ck",
      sql`num_nonnulls(${t.disputeId}, ${t.actionId}) = 1`,
    ),
  ],
);
