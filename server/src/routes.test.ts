import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { listNotifications } from "./modules/notifications/notifications.service.js";
import { getBlockedUsers } from "./modules/blocks/blocks.service.js";
import { getReviewsByUser } from "./modules/reviews/reviews.service.js";

vi.mock("./modules/categories/categories.service.js", () => ({
  getAllCategories: vi.fn(),
}));

vi.mock("./modules/items/items.service.js", () => ({
  getAllItems: vi.fn(),
  getItem: vi.fn(),
  getUserItems: vi.fn(),
}));

vi.mock("./modules/notifications/notifications.service.js", () => ({
  listNotifications: vi.fn(),
}));

vi.mock("./modules/blocks/blocks.service.js", () => ({
  getBlockedUsers: vi.fn(),
}));

vi.mock("./modules/reviews/reviews.service.js", () => ({
  getReviewsByUser: vi.fn(),
}));

import { app } from "./app.js";
import { getAllCategories } from "./modules/categories/categories.service.js";
import {
  getAllItems,
  getItem,
} from "./modules/items/items.service.js";

describe("API routes", () => {
  it("GET /notifications requires authentication", async () => {
  const res = await request(app).get("/api/v1/notifications");

  expect(res.status).toBe(401);
});

it("GET /users/me/blocks requires authentication", async () => {
  const res = await request(app).get("/api/v1/users/me/blocks");

  expect(res.status).toBe(401);
});

it("GET /profiles/:userId/reviews returns reviews", async () => {
  const userId = "123e4567-e89b-42d3-a456-426614174000";

  vi.mocked(getReviewsByUser).mockResolvedValue([] as never);

  const res = await request(app).get(`/api/v1/profiles/${userId}/reviews`);

  expect(res.status).toBe(200);
  expect(res.body).toEqual({
    success: true,
    data: [],
  });
  });
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("GET /categories returns categories", async () => {
    vi.mocked(getAllCategories).mockResolvedValue([] as never);

    const res = await request(app).get("/api/v1/categories");

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toEqual([]);
  });

  it("GET /items returns active items", async () => {
    vi.mocked(getAllItems).mockResolvedValue([] as never);

    const res = await request(app).get("/api/v1/items");

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it("GET /items/:id returns an item", async () => {
    vi.mocked(getItem).mockResolvedValue({ id: "123" } as never);

    const res = await request(app).get("/api/v1/items/123");

    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe("123");
  });

  it("GET /items/:id returns 404 when item does not exist", async () => {
    vi.mocked(getItem).mockResolvedValue(null as never);

    const res = await request(app).get("/api/v1/items/unknown");

    expect(res.status).toBe(404);
  });
});
