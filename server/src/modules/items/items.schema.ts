import { z } from "zod";

export const createItemSchema = z.object({
  categoryId: z.string().uuid(),

  title: z.string().trim().min(1).max(120),

  description: z.string().trim().max(5000).optional(),

  condition: z.enum([
    "NEW",
    "LIKE_NEW",
    "GOOD",
    "FAIR",
    "FOR_PARTS",
  ]).optional(),

  city: z.string().trim().max(80).optional(),

  wants: z.string().trim().max(2000).optional(),

  valueMin: z.number().int().nonnegative().optional(),

  valueMax: z.number().int().nonnegative().optional(),

  attributes: z.record(z.string(), z.unknown()).optional(),

  expiresAt: z.string().datetime().optional(),
}).refine(
  (data) =>
    data.valueMin === undefined ||
    data.valueMax === undefined ||
    data.valueMax >= data.valueMin,
  {
    message: "valueMax must be greater than or equal to valueMin",
    path: ["valueMax"],
  },
);
