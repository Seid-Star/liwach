
import {
    and,
    count,
    desc,
    eq,
    ilike,
    or,
  } from "drizzle-orm";
  
  import { db, schema as s } from "../../database/db.js";
  import { paginate, pageMeta } from "../../utils/paginate.js";
  
  type GetHelpArticlesOptions = {
    q?: string;
    page?: unknown;
    limit?: unknown;
  };
  
  export async function getHelpArticles(
    options: GetHelpArticlesOptions = {},
  ) {
    const { page, limit, offset } = paginate(options);
  
    const search = options.q?.trim();
  
    const conditions = and(
      eq(s.helpArticles.published, true),
      search
        ? or(
            ilike(s.helpArticles.title, `%${search}%`),
            ilike(s.helpArticles.body, `%${search}%`),
            ilike(s.helpArticles.slug, `%${search}%`),
          )
        : undefined,
    );
  
    const [articles, totalResult] = await Promise.all([
      db
        .select()
        .from(s.helpArticles)
        .where(conditions)
        .orderBy(desc(s.helpArticles.createdAt))
        .limit(limit)
        .offset(offset),
  
      db
        .select({ total: count() })
        .from(s.helpArticles)
        .where(conditions),
    ]);
  
    const total = totalResult[0]?.total ?? 0;
  
    return {
      data: articles,
      meta: pageMeta(page, limit, total),
    };
  }
  