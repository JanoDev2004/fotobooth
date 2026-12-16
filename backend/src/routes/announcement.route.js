import { Router } from 'express';
import {
  getPublishedAnnouncements,
  getAllAnnouncementsAdmin,
  getAnnouncementById,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
} from '../controllers/announcement.controller.js';
import { protectRoute, requireAdmin } from '../middleware/auth.middleware.js';
import { uploadPhoto } from '../middleware/upload.js';

const router = Router();

/**
 * Announcements Routes (/api/announcements)
 * Note: '/admin/all' is defined before '/:id' so Express does not match 'admin' as an ID param.
 */

// Public: Fetch published announcements (for homepage section & /announcements page)
router.get('/', getPublishedAnnouncements);

// Admin: Fetch all announcements including unpublished drafts
router.get('/admin/all', protectRoute, requireAdmin, getAllAnnouncementsAdmin);

// Public: Fetch single announcement by ID
router.get('/:id', getAnnouncementById);

// Admin: Post, edit, or delete announcements with optional multipart 'image' upload
router.post('/', protectRoute, requireAdmin, uploadPhoto.single('image'), createAnnouncement);
router.put('/:id', protectRoute, requireAdmin, uploadPhoto.single('image'), updateAnnouncement);
router.delete('/:id', protectRoute, requireAdmin, deleteAnnouncement);

export default router;
