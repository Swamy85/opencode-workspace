import rateLimit from 'express-rate-limit';

// Global limiter across general routes
export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,                  // Max 100 requests per window per IP
  message: { status: 429, message: 'Too many requests, try again later.' }
});

// Strict limiter for sensitive auth endpoints
export const authLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10,                  // Max 10 attempts per hour per IP
  message: { status: 429, message: 'Too many auth attempts. Try again in an hour.' }
});