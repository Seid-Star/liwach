import express from "express";
import request from "supertest";
import { describe, it, expect } from "vitest";
import { securityMiddleware } from "./security.js";

describe("security middleware", () => {
  const app = express();

  app.use(...securityMiddleware);

  app.get("/", (_req, res) => {
    res.json({ message: "OK" });
  });

  it("adds Helmet security headers", async () => {
    const response = await request(app).get("/");

    expect(response.headers["x-content-type-options"]).toBe("nosniff");
  });

  it("allows the configured frontend origin", async () => {
    const response = await request(app)
      .get("/")
      .set("Origin", "http://localhost:5173");

    expect(response.headers["access-control-allow-origin"])
      .toBe("http://localhost:5173");
  });
});
