import { z } from "zod";

export const createReportSchema = z.object({
  targetType: z.string().min(1),
  targetId: z.string().uuid(),
  category: z.enum([
    "SPAM",
    "FRAUD",
    "PROHIBITED_ITEM",
    "HARASSMENT",
    "INAPPROPRIATE",
    "OTHER",
  ]),
  explanation: z.string().min(1),
});

export const reportIdParamsSchema = z.object({
  id: z.string().uuid(),
});