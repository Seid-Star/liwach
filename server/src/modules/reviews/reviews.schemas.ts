import { z } from "zod";

export const createReviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string(),
});

export const exchangeIdParamsSchema = z.object({
  id: z.string().uuid(),
});

export const profileUserIdParamsSchema = z.object({
  userId: z.string().uuid(),
});