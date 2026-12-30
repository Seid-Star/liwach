
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import type { Request, Response, NextFunction } from "express";
import { validate } from "./validate.js";

describe("validate middleware", () => {
  it("accepts valid request body and stores parsed data", () => {
    const req = {
      body: {
        rating: 5,
        comment: "Excellent exchange",
      },
    } as Request;

    const res = {} as Response;
    const next = vi.fn() as unknown as NextFunction;

    const middleware = validate({
      body: z.object({
        rating: z.number().int().min(1).max(5),
        comment: z.string(),
      }),
    });

    middleware(req, res, next);

    expect(next).toHaveBeenCalledWith();
    expect(req.valid?.body).toEqual({
      rating: 5,
      comment: "Excellent exchange",
    });
  });

  it("passes a Zod error when request body is invalid", () => {
    const req = {
      body: {
        rating: 10,
        comment: "Excellent exchange",
      },
    } as Request;

    const res = {} as Response;
    const nextMock = vi.fn();
    const next = nextMock as unknown as NextFunction;

    const middleware = validate({
      body: z.object({
        rating: z.number().int().min(1).max(5),
        comment: z.string(),
      }),
    });

    middleware(req, res, next);

    expect(next).toHaveBeenCalledOnce();

    const error = nextMock.mock.calls[0][0];

    expect(error).toBeInstanceOf(z.ZodError);
  });

  it("validates body, query and params together", () => {
    const req = {
      body: { rating: 4 },
      query: { unread: "true" },
      params: { id: "123" },
    } as unknown as Request;

    const res = {} as Response;
    const next = vi.fn() as unknown as NextFunction;

    const middleware = validate({
      body: z.object({
        rating: z.number().min(1).max(5),
      }),
      query: z.object({
        unread: z.string(),
      }),
      params: z.object({
        id: z.string(),
      }),
    });

    middleware(req, res, next);

    expect(next).toHaveBeenCalledWith();
    expect(req.valid?.body).toEqual({ rating: 4 });
    expect(req.valid?.query).toEqual({ unread: "true" });
    expect(req.valid?.params).toEqual({ id: "123" });
  });
});
