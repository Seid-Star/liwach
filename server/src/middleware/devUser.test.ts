import express, {
  type NextFunction,
  type Request,
  type Response,
} from "express";
import request from "supertest";
import { afterAll, describe, expect, it } from "vitest";
import { pool } from "../database/db.js";
import { devUser, requireUser } from "./devUser.js";

const app = express();
app.use(devUser);
app.get("/me", requireUser, (req, res) => {
  res.json({ user: req.user });
});
app.use(
  (
    err: { status?: number; code?: string },
    _req: Request,
    res: Response,
    _next: NextFunction,
  ) => {
    res.status(err.status ?? 500).json({ error: { code: err.code } });
  },
);

afterAll(() => pool.end());

describe("devUser", () => {
  it("sets req.user from the X-Dev-User header", async () => {
    const res = await request(app).get("/me").set("X-Dev-User", "seid");
    expect(res.status).toBe(200);
    expect(res.body.user.username).toBe("seid");
  });

  it("ignores letter case in the header", async () => {
    const res = await request(app).get("/me").set("X-Dev-User", "SEID");
    expect(res.status).toBe(200);
  });

  it("rejects an unknown user with 401", async () => {
    const res = await request(app).get("/me").set("X-Dev-User", "nobody");
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe("UNAUTHENTICATED");
  });

  it("requireUser rejects a request without the header", async () => {
    const res = await request(app).get("/me");
    expect(res.status).toBe(401);
  });
});
