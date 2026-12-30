
import { z } from "zod";
import type { RequestHandler } from "express";

type ValidationSchemas = {
  body?: z.ZodType;
  query?: z.ZodType;
  params?: z.ZodType;
};

export function validate(schemas: ValidationSchemas): RequestHandler {
  return (req, res, next): void => {
    const valid: {
      body?: unknown;
      query?: unknown;
      params?: unknown;
    } = {};

    for (const key of ["body", "query", "params"] as const) {
      const schema = schemas[key];

      if (!schema) {
        continue;
      }

      const result = schema.safeParse(req[key]);

      if (!result.success) {
        next(result.error);
        return;
      }

      valid[key] = result.data;
    }

    req.valid = valid;
    next();
  };
}
