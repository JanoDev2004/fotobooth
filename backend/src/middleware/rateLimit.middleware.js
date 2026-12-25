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

/**
 * Strict rate limiter for Fotobooth AI prompt generation:
 * limits each IP to 3 requests per 24 hours.
 */
export const aiPromptLimiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000,
  max: 3,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'AI prompt limit reached (3 prompts per 24 hours). Please try again tomorrow.',
  },
});
