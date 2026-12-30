
import { describe, it, expect, vi } from "vitest";
import type { Response } from "express";
import { ok, created, noContent, list } from "./respond.js";

function mockResponse() {
  return {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
    send: vi.fn().mockReturnThis(),
  } as unknown as Response;
}

describe("Response helpers", () => {
  it("ok returns status 200 with data", () => {
    const res = mockResponse();
    const data = { id: "123", name: "Electronics" };

    ok(res, data);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ data });
  });

  it("created returns status 201 with data", () => {
    const res = mockResponse();
    const data = { id: "123" };

    created(res, data);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({ data });
  });

  it("noContent returns status 204 without a body", () => {
    const res = mockResponse();

    noContent(res);

    expect(res.status).toHaveBeenCalledWith(204);
    expect(res.send).toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });

  it("list returns status 200 with data and metadata", () => {
    const res = mockResponse();
    const rows = [{ id: "1" }, { id: "2" }];
    const meta = { page: 1, limit: 20, total: 2 };

    list(res, rows, meta);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ data: rows, meta });
  });
});
