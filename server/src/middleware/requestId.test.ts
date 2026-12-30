import { describe, expect, it, vi } from "vitest";
import type { Request, Response, NextFunction } from "express";
import { requestId } from "./requestId.js";

describe("requestId middleware", () => {
  it("generates a request ID and adds it to the response header", () => {
    const req = {} as Request;

    const setHeader = vi.fn();
    const res = { setHeader } as unknown as Response;

    const next = vi.fn() as unknown as NextFunction;

    requestId(req, res, next);

    expect(req.requestId).toBeDefined();
    expect(typeof req.requestId).toBe("string");
    expect(setHeader).toHaveBeenCalledWith(
      "X-Request-ID",
      req.requestId,
    );
    expect(next).toHaveBeenCalledOnce();
  });
});