
import "express-serve-static-core";

declare global {
  namespace Express {
    interface Request {
      requestId: string;

      valid?: {
        body?: unknown;
        query?: unknown;
        params?: unknown;
      };
    }
  }
}

export {};
