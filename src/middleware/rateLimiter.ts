/**
 * Per-IP rate limiting middleware.
 * Default: 120 requests per 60-second window.
 * Exceeds respond with 429 + Retry-After header.
 */

import rateLimit from "express-rate-limit";

export const didApiRateLimiter = rateLimit({
  windowMs: 60_000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    code: "rate_limit_exceeded",
    message: "Too many requests. Please retry after the window resets.",
  },
});
