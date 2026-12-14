/**
 * Lightweight sliding-window rate limiter (zero external dependencies).
 * Protects auth and AI evaluation endpoints from abuse.
 */
export const createRateLimiter = ({ windowMs = 60_000, maxRequests = 60 } = {}) => {
  const hits = new Map();

  return (req, res, next) => {
    const key = `${req.ip || "unknown"}:${req.baseUrl}`;
    const now = Date.now();
    const record = hits.get(key);

    if (!record || now - record.windowStart > windowMs) {
      hits.set(key, { count: 1, windowStart: now });
      return next();
    }

    record.count += 1;
    if (record.count > maxRequests) {
      return res.status(429).json({
        success: false,
        message: "Too many requests. Please slow down and try again shortly.",
      });
    }

    return next();
  };
};
