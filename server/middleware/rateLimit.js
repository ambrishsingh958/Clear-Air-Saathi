/**
 * In-memory sliding-window rate limiter middleware.
 * Protects AI, auth, and write endpoints from abuse without external dependencies.
 */
export function createRateLimiter({ windowMs = 60_000, max = 30, message = 'Too many requests, please try again shortly.' } = {}) {
  const hits = new Map();

  return (req, res, next) => {
    const key = `${req.ip || 'local'}:${req.baseUrl}${req.path}`;
    const now = Date.now();
    const record = hits.get(key);

    if (!record || now - record.start > windowMs) {
      hits.set(key, { start: now, count: 1 });
      return next();
    }

    record.count += 1;
    if (record.count > max) {
      return res.status(429).json({ error: message });
    }
    return next();
  };
}
