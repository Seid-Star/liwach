import { z } from "zod";

export const createCategorySchema = z.object({
  name: z.string().trim().min(1).max(60),

  slug: z.string().trim().min(1).max(60),

  active: z.boolean().optional(),

  sortOrder: z.number().int().nonnegative().optional(),

  parentId: z.string().uuid().nullable().optional(),
});