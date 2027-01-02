import { Router } from "express";
import { requireUser } from "./middleware/devUser.js";
import { validate } from "./middleware/validate.js";
import { listNotifications } from "./modules/notifications/notifications.service.js";
import { listNotificationsSchema } from "./modules/notifications/notifications.schemas.js";
import { getBlockedUsers } from "./modules/blocks/blocks.service.js";
import { getReviewsByUser } from "./modules/reviews/reviews.service.js";
import { profileUserIdParamsSchema } from "./modules/reviews/reviews.schemas.js";

import { getAllCategories } from "./modules/categories/categories.service.js";
import {
  getAllItems,
  getItem,
} from "./modules/items/items.service.js";

export const router = Router();

// GET /categories
router.get("/categories", async (_req, res, next) => {
  try {
    const categories = await getAllCategories();

    res.json({
      success: true,
      data: categories,
    });
  } catch (error) {
    next(error);
  }
});

// GET /items
router.get("/items", async (_req, res, next) => {
  try {
    const items = await getAllItems();

    res.json({
      success: true,
      data: items,
    });
  } catch (error) {
    next(error);
  }
});

// GET /items/:id
router.get("/items/:id", async (req, res, next) => {
  try {
    const item = await getItem(req.params.id);

    if (!item) {
      res.status(404).json({
        success: false,
        message: "Item not found",
      });
      return;
    }

    res.json({
      success: true,
      data: item,
    });
  } catch (error) {
    next(error);
  }
});

// GET /notifications
router.get(
  "/notifications",
  requireUser,
  validate({ query: listNotificationsSchema }),
  async (req, res, next) => {
    try {
      const query = req.valid?.query as {
        unread?: "true" | "false";
      };

      const notifications = await listNotifications(
        req.user!.id,
        query.unread === "true",
      );

      res.json({
        success: true,
        data: notifications,
      });
    } catch (error) {
      next(error);
    }
  },
);

// GET /users/me/blocks
router.get(
  "/users/me/blocks",
  requireUser,
  async (req, res, next) => {
    try {
      const blockedUsers = await getBlockedUsers(req.user!.id);

      res.json({
        success: true,
        data: blockedUsers,
      });
    } catch (error) {
      next(error);
    }
  },
);

// GET /profiles/:userId/reviews
router.get(
  "/profiles/:userId/reviews",
  validate({ params: profileUserIdParamsSchema }),
  async (req, res, next) => {
    try {
      const params = req.valid?.params as { userId: string };
      const reviews = await getReviewsByUser(params.userId);

      res.json({
        success: true,
        data: reviews,
      });
    } catch (error) {
      next(error);
    }
  },
);