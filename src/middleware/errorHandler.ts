/**
 * Global error handler middleware.
 * Catches all unhandled errors and returns a standardised error envelope:
 *   { code, message, details? }
 */

import { Request, Response, NextFunction } from "express";
import { ApiError } from "../types";

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  console.error("Unhandled error:", err.message);

  const body: ApiError = {
    code: "internalError",
    message: "An unexpected error occurred.",
    details: process.env.NODE_ENV === "development" ? err.message : undefined,
  };

  res.status(502).json(body);
}
