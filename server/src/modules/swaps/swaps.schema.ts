import { z } from "zod";
import { swapStatus } from "../../database/schema/enums.js";

export const swapParams = z.object({ id: z.uuid() });

export const listSwapsQuery = z.object({
  box: z.enum(["sent", "received"]).optional(),
  status: z.enum(swapStatus.enumValues).optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().optional(),
});

// The recipient comes from the requested item, never from the client.
export const createSwapBody = z
  .strictObject({
    offeredItemId: z.uuid(),
    requestedItemId: z.uuid(),
    message: z.string().trim().min(1).max(1000).optional(),
  })
  .refine((b) => b.offeredItemId.toLowerCase() !== b.requestedItemId.toLowerCase(), {
    path: ["requestedItemId"],
    message: "Must be different from the offered item",
  });

export type ListSwapsQuery = z.infer<typeof listSwapsQuery>;
export type CreateSwapBody = z.infer<typeof createSwapBody>;