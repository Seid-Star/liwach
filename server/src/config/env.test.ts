import { describe, expect, it } from "vitest";
import { parseEnv } from "./env.js";

describe("parseEnv", () => {
  it("throws when DATABASE_URL is missing", () => {
    expect(() => parseEnv({})).toThrow(/DATABASE_URL/);
  });

  it("applies defaults and converts PORT to a number", () => {
    const env = parseEnv({
      DATABASE_URL: "postgres://u:p@localhost:5432/db",
      PORT: "4000",
    });
    expect(env.PORT).toBe(4000);
    expect(env.NODE_ENV).toBe("development");
  });
});
