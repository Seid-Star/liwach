import { afterAll, describe, expect, it } from "vitest";
import { pool } from "../../database/db.js";
import { dbStatus } from "./health.service.js";

afterAll(() => pool.end());

describe("health service", () => {
  it("reports the database as up", async () => {
    expect(await dbStatus()).toBe(true);
  });
});
