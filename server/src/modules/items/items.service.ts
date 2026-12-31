import { eq, and, desc } from "drizzle-orm";
import { db } from "../../database/db.js";
import { items } from "../../database/schema/catalog.js";

// Get all publicly available items
export async function getAllItems() {
  return db
    .select()
    .from(items)
    .where(eq(items.status, "ACTIVE"))
    .orderBy(desc(items.createdAt));
}

// Get one public item by ID
export async function getItem(id: string) {
  const [item] = await db
    .select()
    .from(items)
    .where(
      and(
        eq(items.id, id),
        eq(items.status, "ACTIVE"),
      ),
    )
    .limit(1);

  return item ?? null;
}

// Get items belonging to a user
export async function getUserItems(
  ownerId: string,
  status?: (typeof items.$inferSelect)["status"],
) {
  const conditions = [eq(items.ownerId, ownerId)];

  if (status) {
    conditions.push(eq(items.status, status));
  }

  return db
    .select()
    .from(items)
    .where(and(...conditions))
    .orderBy(desc(items.createdAt));
}
