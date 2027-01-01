import type { NextFunction, Request, Response } from "express";
import { sql } from "drizzle-orm";
import { env } from "../config/env.js";
import { db } from "../database/db.js";
import { users } from "../database/schema/identity.js";
import { AppError } from "../utils/errors.js";

export type AuthUser = { id: string; username: string };

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export const devUser = async (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  const name = req.header("x-dev-user");
  if (!name || env.NODE_ENV === "production") return next();

  const [row] = await db
    .select({ id: users.id, username: users.username, status: users.status })
    .from(users)
    .where(sql`lower(${users.username}) = lower(${name})`)
    .limit(1);

  if (!row) throw new AppError(401, "UNAUTHENTICATED", "Unknown dev user");
  if (row.status === "suspended" || row.status === "deactivated") {
    throw new AppError(403, "FORBIDDEN", "Account is not active");
  }

  req.user = { id: row.id, username: row.username };
  next();
};

export const requireUser = (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  if (!req.user) throw new AppError(401, "UNAUTHENTICATED", "Login required");
  next();
};
