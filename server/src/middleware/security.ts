import helmet from "helmet";
import cors from "cors";
import { rateLimit } from "express-rate-limit";

export const securityMiddleware = [
  helmet(),

  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  }),

  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: "draft-8",
    legacyHeaders: false,
  }),
];
