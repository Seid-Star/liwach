import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { AppError } from "../utils/errors.js";

const PG_ERRORS: Record<string, [number, string, string]> = {
  "23505": [409, "DUPLICATE", "This record already exists"],
  "23503": [409, "CONFLICT", "This action conflicts with a related record"],
  "23514": [400, "VALIDATION_FAILED", "Invalid value"],
  "22P02": [400, "VALIDATION_FAILED", "Invalid value"],
};

// Drizzle wraps the pg error, so the PostgreSQL code sits on `cause`.
const pgCode = (err: unknown): string | undefined => {
  let current = err;
  for (let depth = 0; depth < 5; depth++) {
    if (typeof current !== "object" || current === null) return undefined;
    const { code, cause } = current as { code?: unknown; cause?: unknown };
    if (typeof code === "string" && Object.hasOwn(PG_ERRORS, code)) return code;
    current = cause;
  }
  return undefined;
};

const zodFields = (err: ZodError): Record<string, string> => {
  const fields: Record<string, string> = {};
  for (const issue of err.issues) {
    fields[issue.path.join(".") || "_"] ??= issue.message;
  }
  return fields;
};

const toAppError = (err: unknown): AppError => {
  if (err instanceof AppError) return err;

  if (err instanceof ZodError) {
    return new AppError(400, "VALIDATION_FAILED", "Validation failed", zodFields(err));
  }

  const code = pgCode(err);
  if (code) return new AppError(...PG_ERRORS[code]!);

  // Errors raised by express.json()
  const type = (err as { type?: unknown } | null)?.type;
  if (type === "entity.parse.failed") {
    return new AppError(400, "VALIDATION_FAILED", "Malformed JSON body");
  }
  if (type === "entity.too.large") {
    return new AppError(400, "VALIDATION_FAILED", "Request body is too large");
  }

  return new AppError(500, "INTERNAL", "Something went wrong");
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) return next(err);

  const { status, code, message, fields } = toAppError(err);
  if (status >= 500) console.error(err);

  res.status(status).json({ error: { code, message, fields } });
};