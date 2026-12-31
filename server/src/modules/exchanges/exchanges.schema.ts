import { z } from "zod";
import { exStatus } from "../../database/schema/enums.js";

export const exchangeParams = z.object({ id: z.uuid() });

export const listExchangesQuery = z.object({
  status: z.enum(exStatus.enumValues).optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().optional(),
});

export type ListExchangesQuery = z.infer<typeof listExchangesQuery>;