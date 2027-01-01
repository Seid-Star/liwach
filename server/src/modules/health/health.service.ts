import { sql } from "drizzle-orm";
import { db } from "../../database/db.js";

export const dbStatus = async (): Promise<boolean> => {
  try {
    await db.execute(sql`select 1`);
    return true;
  } catch {
    return false;
  }
};
