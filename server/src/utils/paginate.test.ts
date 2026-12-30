
import { describe, it, expect } from "vitest";
import { paginate, pageMeta } from "./paginate.js";

describe("Pagination helpers", () => {
  it("uses default page and limit", () => {
    expect(paginate({})).toEqual({
      page: 1,
      limit: 20,
      offset: 0,
    });
  });

  it("calculates offset correctly", () => {
    expect(paginate({ page: 3, limit: 10 })).toEqual({
      page: 3,
      limit: 10,
      offset: 20,
    });
  });

  it("does not allow a limit greater than 50", () => {
    expect(paginate({ page: 1, limit: 100 })).toEqual({
      page: 1,
      limit: 50,
      offset: 0,
    });
  });

  it("uses defaults for invalid page and limit", () => {
    expect(paginate({ page: -2, limit: -5 })).toEqual({
      page: 1,
      limit: 20,
      offset: 0,
    });
  });

  it("returns correct pagination metadata", () => {
    expect(pageMeta(2, 10, 35)).toEqual({
      page: 2,
      limit: 10,
      total: 35,
    });
  });
});
