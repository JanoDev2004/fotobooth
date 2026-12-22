import { Router } from 'express';
import {
  submitHeroSlide,
  getPublicHeroSlides,
  getAllHeroSlidesAdmin,
  toggleHeroSlideVisibility,
  deleteHeroSlide,
  getHeroSlideNotifications,
  updateHeroSlideNotificationStatus,
  markAllHeroSlidesRead,
  dismissHeroSlideNotification,
} from '../controllers/heroSlide.controller.js';
import { protectRoute, requireAdmin } from '../middleware/auth.middleware.js';
import { uploadPhoto } from '../middleware/upload.js';
import { hourlySubmissionLimiter } from '../middleware/rateLimit.middleware.js';

const router = Router();

// Public: Submit finalized photostrip with consent
router.post('/', hourlySubmissionLimiter, uploadPhoto.single('image'), submitHeroSlide);

// Public: Fetch admin-approved photostrips for Hero section
router.get('/public', getPublicHeroSlides);

// Admin: Cloud photostrip notifications for AdminHeader bell modal
router.get('/notifications', protectRoute, requireAdmin, getHeroSlideNotifications);
router.patch('/notifications/read-all', protectRoute, requireAdmin, markAllHeroSlidesRead);
router.delete('/notifications/:id', protectRoute, requireAdmin, dismissHeroSlideNotification);

// Admin: Manage all submitted photostrips & toggle Hero visibility
router.get('/admin', protectRoute, requireAdmin, getAllHeroSlidesAdmin);
router.patch('/:id/status', protectRoute, requireAdmin, updateHeroSlideNotificationStatus);
router.patch('/:id/hero', protectRoute, requireAdmin, toggleHeroSlideVisibility);
router.delete('/:id', protectRoute, requireAdmin, deleteHeroSlide);

export default router;
