import { Router } from 'express';
import {
  trackPageEvent,
  getAnalyticsSummary,
} from '../controllers/analytics.controller.js';
import { protectRoute, requireAdmin } from '../middleware/auth.middleware.js';

const router = Router();

/**
 * Site Analytics Routes (/api/analytics)
 */

// Public: Record page open ('enter') or exit ('leave') + daily unique visitor count
router.post('/track', trackPageEvent);

// Admin: Fetch daily unique users & most opened / left page stats
router.get('/summary', protectRoute, requireAdmin, getAnalyticsSummary);

export default router;
