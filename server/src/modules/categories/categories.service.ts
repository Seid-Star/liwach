import { eq, asc } from "drizzle-orm";
import { db } from "../../database/db.js";
import { categories } from "../../database/schema/catalog.js";

export async function getAllCategories() {
  return db
    .select()
    .from(categories)
    .orderBy(asc(categories.sortOrder));
}

export async function getCategoryById(id: string) {
  const [category] = await db
    .select()
    .from(categories)
    .where(eq(categories.id, id))
    .limit(1);

  return category ?? null;
}
