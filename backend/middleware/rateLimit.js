const buckets = new Map();

export const rateLimit = ({ windowMs = 60_000, max = 20 } = {}) =>
  (req, res, next) => {
    const identity = req.auth?.()?.userId || req.ip || "anonymous";
    const key = `${identity}:${req.baseUrl}`;
    const now = Date.now();
    const bucket = buckets.get(key);

    if (!bucket || bucket.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (bucket.count >= max) {
      res.setHeader("Retry-After", Math.ceil((bucket.resetAt - now) / 1000));
      return res.status(429).json({ success: false, message: "Too many requests. Please try again shortly." });
    }

    bucket.count += 1;
    next();
  };
