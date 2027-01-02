import { z } from "zod";

export const conversationParams = z.object({ id: z.uuid() });

export const listMessagesQuery = z.object({
  before: z.iso.datetime().optional(),
  limit: z.coerce.number().int().positive().optional(),
});

// The image arrives as a multipart file, not in the body. The service must
// require text or a file (the database check messages_content_ck backs this up).
export const createMessageBody = z.strictObject({
  clientId: z.string().min(1).max(40),
  text: z.string().trim().min(1).max(2000).optional(),
});

export type ListMessagesQuery = z.infer<typeof listMessagesQuery>;
export type CreateMessageBody = z.infer<typeof createMessageBody>;