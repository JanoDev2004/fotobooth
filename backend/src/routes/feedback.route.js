import { Router } from 'express';
import {
  createFeedback,
  getPublicRecommendations,
  getFeaturedFeedback,
  getAllFeedback,
  getFeedbackNotifications,
  markAllFeedbackRead,
  dismissFeedbackNotification,
  updateFeedbackStatus,
  toggleFeaturedFeedback,
  deleteFeedback,
} from '../controllers/feedback.controller.js';
import { protectRoute, requireAdmin } from '../middleware/auth.middleware.js';
import { verifyTurnstile } from '../middleware/turnstile.middleware.js';
import { hourlySubmissionLimiter } from '../middleware/rateLimit.middleware.js';
import { uploadFeedbackAttachment } from '../middleware/upload.js';

const router = Router();

/**
 * Feedback Routes (/api/feedback)
 */

// Public: Submit anonymous post-download rating + message + optional attachment
router.post('/', hourlySubmissionLimiter, uploadFeedbackAttachment.single('attachment'), verifyTurnstile, createFeedback);

// Public: Read recent & featured feedback
router.get('/public', getPublicRecommendations);
router.get('/featured', getFeaturedFeedback);

// Admin: Feedback notifications for AdminHeader bell modal
router.get('/notifications', protectRoute, requireAdmin, getFeedbackNotifications);
router.patch('/notifications/read-all', protectRoute, requireAdmin, markAllFeedbackRead);
router.delete('/notifications/:id', protectRoute, requireAdmin, dismissFeedbackNotification);

// Admin: View all feedback submissions, mark unread/read, feature on home page, or delete
router.get('/', protectRoute, requireAdmin, getAllFeedback);
router.patch('/:id/status', protectRoute, requireAdmin, updateFeedbackStatus);
router.patch('/:id/featured', protectRoute, requireAdmin, toggleFeaturedFeedback);
router.delete('/:id', protectRoute, requireAdmin, deleteFeedback);

export default router;
