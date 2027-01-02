
import { z } from "zod";
import { registry } from "./openapi.js";
import { listNotificationsSchema } from "../modules/notifications/notifications.schemas.js";
import { profileUserIdParamsSchema } from "../modules/reviews/reviews.schemas.js";

const notificationSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  type: z.string(),
  title: z.string(),
  body: z.string().nullable(),
  refType: z.string().nullable(),
  refId: z.string().uuid().nullable(),
  readAt: z.string().datetime().nullable(),
  createdAt: z.string().datetime(),
});

const blockedUserSchema = z.object({
  id: z.string().uuid(),
  username: z.string(),
  fullName: z.string().nullable(),
  avatarKey: z.string().nullable(),
  blockedAt: z.string().datetime(),
});

const reviewSchema = z.object({
  id: z.string().uuid(),
  exchangeId: z.string().uuid(),
  reviewerId: z.string().uuid(),
  revieweeId: z.string().uuid(),
  rating: z.number().int(),
  comment: z.string().nullable(),
  createdAt: z.string().datetime(),
});

const errorResponse = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
  }),
});

registry.registerPath({
  method: "get",
  path: "/notifications",
  tags: ["Notifications"],
  summary: "List the current user's notifications",
  request: { query: listNotificationsSchema },
  responses: {
    200: {
      description: "Notifications retrieved successfully",
      content: {
        "application/json": {
          schema: z.object({
            success: z.literal(true),
            data: z.array(notificationSchema),
          }),
        },
      },
    },
    401: {
      description: "Authentication required",
      content: { "application/json": { schema: errorResponse } },
    },
  },
});

registry.registerPath({
  method: "get",
  path: "/users/me/blocks",
  tags: ["Blocks"],
  summary: "List users blocked by the current user",
  responses: {
    200: {
      description: "Blocked users retrieved successfully",
      content: {
        "application/json": {
          schema: z.object({
            success: z.literal(true),
            data: z.array(blockedUserSchema),
          }),
        },
      },
    },
    401: {
      description: "Authentication required",
      content: { "application/json": { schema: errorResponse } },
    },
  },
});

registry.registerPath({
  method: "get",
  path: "/profiles/{userId}/reviews",
  tags: ["Reviews"],
  summary: "List reviews received by a user",
  request: { params: profileUserIdParamsSchema },
  responses: {
    200: {
      description: "Reviews retrieved successfully",
      content: {
        "application/json": {
          schema: z.object({
            success: z.literal(true),
            data: z.array(reviewSchema),
          }),
        },
      },
    },
  },
});
