import { Router } from "express";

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

