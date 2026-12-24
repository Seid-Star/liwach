import { pgEnum as e } from "drizzle-orm/pg-core";
export const acctStatus = e("acct_status", [
  "active",
  "restricted",
  "suspended",
  "deactivated",
]);
export const tokenKind = e("token_kind", [
  "VERIFY_EMAIL",
  "VERIFY_PHONE",
  "RESET_PASSWORD",
]);
export const itemStatus = e("item_status", [
  "DRAFT",
  "PENDING_MODERATION",
  "ACTIVE",
  "RESERVED",
  "UNAVAILABLE",
  "EXCHANGED",
  "REJECTED",
  "REMOVED",
  "ARCHIVED",
]);
export const itemCond = e("item_condition", [
  "NEW",
  "LIKE_NEW",
  "GOOD",
  "FAIR",
  "FOR_PARTS",
]);
export const attrType = e("attr_type", ["TEXT", "NUMBER", "SELECT", "BOOLEAN"]);
export const swapStatus = e("swap_status", [
  "PENDING",
  "COUNTEROFFERED",
  "ACCEPTED",
  "REJECTED",
  "WITHDRAWN",
  "EXPIRED",
  "CANCELLED",
]);
export const swapAction = e("swap_action", [
  "CREATED",
  "COUNTERED",
  "ACCEPTED",
  "REJECTED",
  "WITHDRAWN",
  "EXPIRED",
  "CANCELLED",
]);
export const exStatus = e("exchange_status", [
  "AGREED",
  "SCHEDULING",
  "READY_FOR_HANDOVER",
  "HANDOVER_IN_PROGRESS",
  "AWAITING_CONFIRMATION",
  "COMPLETED",
  "DISPUTED",
  "CANCELLED",
  "FAILED",
]);
export const resStatus = e("reservation_status", [
  "ACTIVE",
  "RELEASED",
  "CONSUMED",
]);
export const repCat = e("report_category", [
  "SPAM",
  "FRAUD",
  "PROHIBITED_ITEM",
  "HARASSMENT",
  "INAPPROPRIATE",
  "OTHER",
]);
export const repStatus = e("report_status", [
  "OPEN",
  "IN_REVIEW",
  "RESOLVED",
  "DISMISSED",
]);
export const modAction = e("moderation_action", [
  "WARN",
  "RESTRICT",
  "SUSPEND",
  "REACTIVATE",
  "REMOVE_ITEM",
  "APPROVE_ITEM",
  "REJECT_ITEM",
]);
export const disStatus = e("dispute_status", [
  "OPEN",
  "IN_REVIEW",
  "INFO_REQUESTED",
  "RESOLVED",
  "CLOSED",
]);
export const disKind = e("dispute_event_kind", [
  "MESSAGE",
  "NOTE",
  "INFO_REQUEST",
  "FINDING",
  "STATUS",
]);
export const appStatus = e("appeal_status", [
  "PENDING",
  "UPHELD",
  "OVERTURNED",
]);
export const tkStatus = e("ticket_status", [
  "OPEN",
  "IN_PROGRESS",
  "WAITING_USER",
  "RESOLVED",
  "CLOSED",
]);
export const tkPrio = e("ticket_priority", ["LOW", "NORMAL", "HIGH", "URGENT"]);
