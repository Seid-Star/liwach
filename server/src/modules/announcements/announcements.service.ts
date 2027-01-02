import {
    and,
    desc,
    eq,
    isNull,
    lte,
    or,
    gt,
  } from "drizzle-orm";
  
  import { db, schema as s } from "../../database/db.js";
  
  export async function getAnnouncements() {
    const now = new Date();
  
    const announcements = await db
      .select()
      .from(s.announcements)
      .where(
        and(
          lte(s.announcements.startsAt, now),
          or(
            isNull(s.announcements.endsAt),
            gt(s.announcements.endsAt, now),
          ),
        ),
      )
      .orderBy(desc(s.announcements.startsAt));
  
    return {
      data: announcements,
    };
  }