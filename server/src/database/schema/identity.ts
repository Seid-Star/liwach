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
import { acctStatus, tokenKind } from "./enums.js";

export const users = pgTable(
  "users",
  {
    id: pk(),
    email: varchar("email", { length: 254 }),
    phone: varchar("phone", { length: 20 }),
    username: varchar("username", { length: 30 }).notNull(),
    passHash: text("pass_hash").notNull(),
    status: acctStatus("status").notNull().default("active"),
    verifiedAt: tz("verified_at"),
    createdAt: ts("created_at"),
    updatedAt: ts("updated_at"),
  },
  (t) => [
    uniqueIndex("users_email_uq").on(sql`lower(${t.email})`),
    uniqueIndex("users_username_uq").on(sql`lower(${t.username})`),
    uniqueIndex("users_phone_uq").on(t.phone),
    check(
      "users_contact_ck",
      sql`${t.email} is not null or ${t.phone} is not null`,
    ),
  ],
);

export const profiles = pgTable("profiles", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  fullName: varchar("full_name", { length: 80 }),
  bio: varchar("bio", { length: 500 }),
  avatarKey: text("avatar_key"),
  city: varchar("city", { length: 80 }),
  lang: varchar("lang", { length: 5 }).notNull().default("en"),
  privacy: jsonb("privacy").notNull().default({}),
});

export const roles = pgTable("roles", {
  id: smallint("id").primaryKey().generatedAlwaysAsIdentity(),
  name: varchar("name", { length: 30 }).notNull().unique(),
  descr: varchar("descr", { length: 200 }),
});

export const permissions = pgTable("permissions", {
  id: smallint("id").primaryKey().generatedAlwaysAsIdentity(),
  code: varchar("code", { length: 50 }).notNull().unique(),
});

export const rolePermissions = pgTable(
  "role_permissions",
  {
    roleId: smallint("role_id")
      .notNull()
      .references(() => roles.id, { onDelete: "cascade" }),
    permId: smallint("perm_id")
      .notNull()
      .references(() => permissions.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.roleId, t.permId] })],
);

export const userRoles = pgTable(
  "user_roles",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    roleId: smallint("role_id")
      .notNull()
      .references(() => roles.id),
    grantedBy: fk("granted_by", () => users.id, "set null"),
    grantedAt: ts("granted_at"),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.roleId] }),
    index("user_roles_role_idx").on(t.roleId),
  ],
);

export const sessions = pgTable(
  "sessions",
  {
    id: pk(),
    userId: fk("user_id", () => users.id, "cascade").notNull(),
    tokenHash: text("token_hash").notNull().unique(),
    ip: varchar("ip", { length: 45 }),
    userAgent: text("user_agent"),
    createdAt: ts("created_at"),
    lastSeenAt: ts("last_seen_at"),
    expiresAt: tz("expires_at").notNull(),
    revokedAt: tz("revoked_at"),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

export const authTokens = pgTable(
  "auth_tokens",
  {
    id: pk(),
    userId: fk("user_id", () => users.id, "cascade").notNull(),
    kind: tokenKind("kind").notNull(),
    codeHash: text("code_hash").notNull(),
    expiresAt: tz("expires_at").notNull(),
    usedAt: tz("used_at"),
    createdAt: ts("created_at"),
  },
  (t) => [index("auth_tokens_user_idx").on(t.userId, t.kind)],
);

export const mfaSecrets = pgTable("mfa_secrets", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  secretEnc: text("secret_enc").notNull(),
  enabledAt: tz("enabled_at"),
});

export const securityEvents = pgTable(
  "security_events",
  {
    id: pk(),
    userId: fk("user_id", () => users.id, "set null"),
    type: varchar("type", { length: 40 }).notNull(),
    ip: varchar("ip", { length: 45 }),
    userAgent: text("user_agent"),
    meta: jsonb("meta"),
    createdAt: ts("created_at"),
  },
  (t) => [index("sec_events_user_idx").on(t.userId, t.createdAt)],
);

export const deletionRequests = pgTable("deletion_requests", {
  id: pk(),
  userId: fk("user_id", () => users.id, "cascade").notNull(),
  reason: text("reason"),
  requestedAt: ts("requested_at"),
  scheduledFor: tz("scheduled_for").notNull(),
  cancelledAt: tz("cancelled_at"),
  completedAt: tz("completed_at"),
});
