import { z } from "zod";

export const userIdParams = z.object({ userId: z.uuid() });

export const updateProfileBody = z
  .object({
    fullName: z.string().trim().min(1).max(80),
    bio: z.string().trim().max(500),
    city: z.string().trim().min(1).max(80),
    lang: z.string().trim().min(2).max(5),
  })
  .partial()
  .strict()
  .refine((v) => Object.keys(v).length > 0, {
    message: "Send at least one field",
  });

export const privacyBody = z
  .object({
    showCity: z.boolean(),
    showFullName: z.boolean(),
  })
  .partial()
  .strict()
  .refine((v) => Object.keys(v).length > 0, {
    message: "Send at least one field",
  });

export type UpdateProfileInput = z.infer<typeof updateProfileBody>;
export type PrivacyInput = z.infer<typeof privacyBody>;
