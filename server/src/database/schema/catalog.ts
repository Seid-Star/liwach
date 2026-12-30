import {
  pgTable,
  uuid,
  varchar,
  text,
  boolean,
  jsonb,
  integer,
  smallint,
  primaryKey,
  index,
  uniqueIndex,
  check,
  AnyPgColumn,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { pk, ts, tz, fk } from "./_h.js";
import { itemStatus, itemCond, attrType } from "./enums.js";
import { users } from "./identity.js";

export const categories = pgTable(
  "categories",
  {
    id: pk(),
    parentId: fk("parent_id", (): AnyPgColumn => categories.id),
    name: varchar("name", { length: 60 }).notNull(),
    slug: varchar("slug", { length: 60 }).notNull().unique(),
    active: boolean("active").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [index("categories_parent_idx").on(t.parentId)],
);

export const categoryAttributes = pgTable(
  "category_attributes",
  {
    id: pk(),
    categoryId: fk("category_id", () => categories.id, "cascade").notNull(),
    key: varchar("key", { length: 40 }).notNull(),
    label: varchar("label", { length: 60 }).notNull(),
    type: attrType("type").notNull().default("TEXT"),
    options: jsonb("options"),
    required: boolean("required").notNull().default(false),
  },
  (t) => [uniqueIndex("cat_attr_uq").on(t.categoryId, t.key)],
);

export const items = pgTable(
  "items",
  {
    id: pk(),
    ownerId: fk("owner_id", () => users.id).notNull(),
    categoryId: fk("category_id", () => categories.id).notNull(),
    title: varchar("title", { length: 120 }).notNull(),
    description: text("description").notNull().default(""),
    condition: itemCond("condition"),
    city: varchar("city", { length: 80 }),
    wants: text("wants"),
    valueMin: integer("value_min"),
    valueMax: integer("value_max"),
    attributes: jsonb("attributes").notNull().default({}),
    status: itemStatus("status").notNull().default("DRAFT"),
    expiresAt: tz("expires_at"),
    createdAt: ts("created_at"),
    updatedAt: ts("updated_at"),
  },
  (t) => [
    index("items_owner_idx").on(t.ownerId),
    index("items_cat_status_idx").on(t.categoryId, t.status),
    index("items_status_created_idx").on(t.status, t.createdAt),
    index("items_fts_idx").using(
      "gin",
      sql`to_tsvector('simple', ${t.title} || ' ' || ${t.description})`,
    ),
    check(
      "items_value_ck",
      sql`${t.valueMax} is null or ${t.valueMin} is null or ${t.valueMax} >= ${t.valueMin}`,
    ),
  ],
);

export const itemImages = pgTable(
  "item_images",
  {
    id: pk(),
    itemId: fk("item_id", () => items.id, "cascade").notNull(),
    key: text("key").notNull(),
    position: smallint("position").notNull().default(0),
    createdAt: ts("created_at"),
  },
  (t) => [index("item_images_item_idx").on(t.itemId, t.position)],
);

export const itemStatusHistory = pgTable(
  "item_status_history",
  {
    id: pk(),
    itemId: fk("item_id", () => items.id, "cascade").notNull(),
    fromStatus: itemStatus("from_status"),
    toStatus: itemStatus("to_status").notNull(),
    changedBy: fk("changed_by", () => users.id, "set null"),
    reason: text("reason"),
    createdAt: ts("created_at"),
  },
  (t) => [index("item_hist_item_idx").on(t.itemId, t.createdAt)],
);

export const favorites = pgTable(
  "favorites",
  {
    userId: fk("user_id", () => users.id, "cascade").notNull(),
    itemId: fk("item_id", () => items.id, "cascade").notNull(),
    createdAt: ts("created_at"),
  },
  (t) => [primaryKey({ columns: [t.userId, t.itemId] })],
);

export const wishlists = pgTable(
  "wishlists",
  {
    id: pk(),
    userId: fk("user_id", () => users.id, "cascade").notNull(),
    name: varchar("name", { length: 60 }).notNull(),
    createdAt: ts("created_at"),
  },
  (t) => [index("wishlists_user_idx").on(t.userId)],
);

export const wishlistItems = pgTable(
  "wishlist_items",
  {
    wishlistId: fk("wishlist_id", () => wishlists.id, "cascade").notNull(),
    itemId: fk("item_id", () => items.id, "cascade").notNull(),
    addedAt: ts("added_at"),
  },
  (t) => [primaryKey({ columns: [t.wishlistId, t.itemId] })],
);

export const userPrefs = pgTable("user_prefs", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  valueMin: integer("value_min"),
  valueMax: integer("value_max"),
  conditions: itemCond("conditions").array(),
  cities: varchar("cities", { length: 80 }).array(),
});

export const prefCategories = pgTable(
  "pref_categories",
  {
    userId: fk("user_id", () => users.id, "cascade").notNull(),
    categoryId: fk("category_id", () => categories.id, "cascade").notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.categoryId] })],
);

export const categoryFollows = pgTable(
  "category_follows",
  {
    userId: fk("user_id", () => users.id, "cascade").notNull(),
    categoryId: fk("category_id", () => categories.id, "cascade").notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.categoryId] })],
);

export const savedSearches = pgTable(
  "saved_searches",
  {
    id: pk(),
    userId: fk("user_id", () => users.id, "cascade").notNull(),
    name: varchar("name", { length: 60 }).notNull(),
    query: jsonb("query").notNull(),
    alerts: boolean("alerts").notNull().default(false),
    createdAt: ts("created_at"),
  },
  (t) => [index("saved_searches_user_idx").on(t.userId)],
);
