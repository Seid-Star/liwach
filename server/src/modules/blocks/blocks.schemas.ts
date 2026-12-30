import { z } from "zod";

export const blockUserParamsSchema = z.object({
  userId: z.string().uuid(),
});