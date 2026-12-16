import rateLimit from 'express-rate-limit';

/**
 * Rate limiter for sensitive public/auth submission endpoints:
 * limits each IP to 100 requests per 1 hour.
 */
export const hourlySubmissionLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again in an hour.',
  },
});
