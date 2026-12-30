import type { Response } from "express";

export function ok(res: Response, data: unknown) {
  return res.status(200).json({ data });
}

export function created(res: Response, data: unknown) {
  return res.status(201).json({ data });
}

export function noContent(res: Response) {
  return res.status(204).send();
}

export function list(
  res: Response,
  rows: unknown[],
  meta: unknown
) {
  return res.status(200).json({
    data: rows,
    meta,
  });
}
