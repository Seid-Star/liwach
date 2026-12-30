import { afterEach, describe, expect, it, vi } from "vitest";
import { logger } from "./logger.js";

describe("logger", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("logs INFO messages", () => {
    const spy = vi.spyOn(console, "log").mockImplementation(() => {});

    logger.info("Server started");

    expect(spy).toHaveBeenCalledOnce();
    expect(spy.mock.calls[0][0]).toContain("[INFO] Server started");
  });

  it("logs WARN messages", () => {
    const spy = vi.spyOn(console, "log").mockImplementation(() => {});

    logger.warn("Something needs attention");

    expect(spy.mock.calls[0][0]).toContain("[WARN] Something needs attention");
  });

  it("logs ERROR messages", () => {
    const spy = vi.spyOn(console, "log").mockImplementation(() => {});

    logger.error("Something failed");

    expect(spy.mock.calls[0][0]).toContain("[ERROR] Something failed");
  });
});
