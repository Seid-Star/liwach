import express, { type RequestHandler } from "express";
import { devUser } from "./middleware/devUser.js";
import { errorHandler } from "./middleware/error.js";
import { requestId } from "./middleware/requestId.js";
import { securityMiddleware } from "./middleware/security.js";
import { router } from "./routes.js";
import { docsRouter } from "./docs/routes.js";
import "./docs/endpoints.js";

export const app = express();

const notFound: RequestHandler = (_req, res) => {
  res.status(404).json({
    error: {
      code: "NOT_FOUND",
      message: "Route not found",
    },
  });
};

app.disable("x-powered-by");
app.use(requestId);
app.use(...securityMiddleware);
app.use(express.json({ limit: "1mb" }));
app.use("/api/v1", devUser, router);
app.use("/docs", docsRouter);
app.use(notFound);
app.use(errorHandler);
