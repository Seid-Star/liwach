import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./modules/categories/categories.service.js", () => ({
  getAllCategories: vi.fn(),
}));

vi.mock("./modules/items/items.service.js", () => ({
  getAllItems: vi.fn(),
  getItem: vi.fn(),
  getUserItems: vi.fn(),
}));

import { app } from "./app.js";
import { getAllCategories } from "./modules/categories/categories.service.js";
import {
  getAllItems,
  getItem,
} from "./modules/items/items.service.js";

describe("API routes", () => {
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
