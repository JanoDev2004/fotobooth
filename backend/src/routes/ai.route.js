import { Router } from 'express';
import { designPhotostrip } from '../controllers/ai.controller.js';
import { aiPromptLimiter } from '../middleware/rateLimit.middleware.js';

const router = Router();

/**
 * AI Assistant Routes (/api/ai)
 */
router.post('/design-photostrip', aiPromptLimiter, designPhotostrip);

export default router;
