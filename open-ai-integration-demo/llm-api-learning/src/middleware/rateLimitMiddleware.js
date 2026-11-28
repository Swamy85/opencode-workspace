
const requestCounts = new Map();

export const rateLimit = ({
  windowMs = 60 * 1000,
  maxRequests = 20
} = {}) => {
  return (req, res, next) => {
    const key = req.ip;
    const now = Date.now();

    let record = requestCounts.get(key);

    if (!record || now - record.startTime >= windowMs) {
      record = {
        count: 0,
        startTime: now
      };
    }

    record.count += 1;
    requestCounts.set(key, record);

    res.setHeader("X-RateLimit-Limit", maxRequests);
    res.setHeader(
      "X-RateLimit-Remaining",
      Math.max(0, maxRequests - record.count)
    );

    if (record.count > maxRequests) {
      return res.status(429).json({
        success: false,
        error: "Too many requests. Please try again later.",
        code: "RATE_LIMIT_EXCEEDED"
      });
    }

    next();
  };
};
