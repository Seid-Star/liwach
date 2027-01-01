import { DrizzleQueryError } from "drizzle-orm";
import express from "express";
import request from "supertest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { AppError } from "../utils/errors.js";
import { errorHandler } from "./error.js";

const run = (thrown: () => unknown) => {
  const app = express();
  app.get("/", () => {
    throw thrown();
  });
  app.use(errorHandler);
  return request(app).get("/");
};

const dbError = (code: string) =>
  new DrizzleQueryError("select 1", [], Object.assign(new Error("secret"), { code }));

describe("errorHandler", () => {
  afterEach(() => vi.restoreAllMocks());

  it("keeps the status, code and fields of an AppError", async () => {
    const res = await run(() => new AppError(404, "NOT_FOUND", "Swap not found", { id: "unknown" }));
    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      error: { code: "NOT_FOUND", message: "Swap not found", fields: { id: "unknown" } },
    });
  });

  it("maps a ZodError to 400 with fields", async () => {
    const res = await run(() => z.object({ name: z.string() }).safeParse({}).error);
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_FAILED");
    expect(res.body.error.fields).toHaveProperty("name");
  });

  it.each([
    ["23505", 409, "DUPLICATE"],
    ["23503", 409, "CONFLICT"],
    ["23514", 400, "VALIDATION_FAILED"],
    ["22P02", 400, "VALIDATION_FAILED"],
  ])("maps PostgreSQL %s to %i %s", async (pg, status, code) => {
    const res = await run(() => dbError(pg));
    expect(res.status).toBe(status);
    expect(res.body.error.code).toBe(code);
    expect(res.text).not.toContain("secret");
  });

  it("hides internal details for unknown errors", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const res = await run(() => new Error("secret"));
    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: { code: "INTERNAL", message: "Something went wrong" } });
  });

  it("maps malformed JSON to 400", async () => {
    const app = express();
    app.use(express.json());
    app.use(errorHandler);
    const res = await request(app).post("/").type("json").send("{bad");
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_FAILED");
  });
});