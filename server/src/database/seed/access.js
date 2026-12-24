import { db, pool, schema as s } from "../db.js";
import { inArray, ne, and, notInArray, eq } from "drizzle-orm";

const roles = [
  ["user", "Registered user"],
  ["moderator", "Reviews reports, listings and disputes"],
  ["support", "Handles support tickets"],
  ["admin", "Manages the platform"],
  ["superadmin", "Manages roles, security and system settings"],
];
const perms = [
  "users.manage",
  "listings.moderate",
  "reports.review",
  "disputes.manage",
  "tickets.manage",
  "categories.manage",
  "announcements.manage",
  "analytics.view",
  "audit.view",
  "settings.manage",
  "roles.manage",
  "security.manage",
];
const top = ["roles.manage", "security.manage"];
const map = {
  moderator: ["listings.moderate", "reports.review", "disputes.manage"],
  support: ["tickets.manage"],
  admin: perms.filter((p) => !top.includes(p)),
  superadmin: perms,
};

await db
  .insert(s.roles)
  .values(roles.map(([name, descr]) => ({ name, descr })))
  .onConflictDoNothing();
await db
  .insert(s.permissions)
  .values(perms.map((code) => ({ code })))
  .onConflictDoNothing();
const R = await db.select().from(s.roles),
  P = await db.select().from(s.permissions);
const rid = Object.fromEntries(R.map((r) => [r.name, r.id])),
  pid = Object.fromEntries(P.map((p) => [p.code, p.id]));
const rows = Object.entries(map).flatMap(([r, ps]) =>
  ps.map((p) => ({ roleId: rid[r], permId: pid[p] })),
);
await db.insert(s.rolePermissions).values(rows).onConflictDoNothing();
console.log(
  "seeded",
  R.length,
  "roles,",
  P.length,
  "permissions,",
  rows.length,
  "links",
);
await pool.end();
