import { Router } from 'express';
import { designPhotostrip } from '../controllers/ai.controller.js';
import { hourlySubmissionLimiter } from '../middleware/rateLimit.middleware.js';

const router = Router();

/**
 * AI Assistant Routes (/api/ai)
 */
router.post('/design-photostrip', hourlySubmissionLimiter, designPhotostrip);

export default router;
