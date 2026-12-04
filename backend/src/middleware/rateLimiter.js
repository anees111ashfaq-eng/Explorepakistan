import { ApiError } from '../utils/ApiError.js';

/**
 * Lightweight in-memory sliding-window rate limiter per client IP.
 * Protects costly endpoints such as AI chat and itinerary generation.
 */
export function createRateLimiter({ windowMs = 60_000, maxRequests = 20 } = {}) {
  const hits = new Map();

  return (req, _res, next) => {
    const key = req.ip || req.socket?.remoteAddress || 'unknown';
    const now = Date.now();
    const windowStart = now - windowMs;

    const timestamps = (hits.get(key) || []).filter((ts) => ts > windowStart);

    if (timestamps.length >= maxRequests) {
      return next(
        new ApiError(
          429,
          'Too many AI requests from this IP. Please wait a moment before trying again.'
        )
      );
    }

    timestamps.push(now);
    hits.set(key, timestamps);
    return next();
  };
}
