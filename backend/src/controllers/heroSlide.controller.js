import HeroSlide from '../models/HeroSlide.js';
import cloudinary, { uploadBufferToCloudinary } from '../config/cloudinary.js';
import { getIO } from '../config/socket.js';

const VALID_STATUSES = ['unread', 'read'];

async function getActiveUnreadCount() {
  return HeroSlide.countDocuments({
    status: 'unread',
    notificationDismissed: { $ne: true },
  });
}

function emitAdminNotification(event, payload) {
  try {
    getIO().to('admin:notifications').emit(event, payload);
  } catch {
    // Socket server may not be initialized in isolated test runs
  }
}

function hasCloudinaryConfig() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

async function uploadHeroSlideImage(file) {
  if (!file) return { imageUrl: '', imagePublicId: '' };
  if (hasCloudinaryConfig()) {
    const uploaded = await uploadBufferToCloudinary(file.buffer, {
      folder: 'fotobooth/hero-slides',
    });
    return {
      imageUrl: uploaded.secure_url,
      imagePublicId: uploaded.public_id,
    };
  }
  const base64 = file.buffer.toString('base64');
  return {
    imageUrl: `data:${file.mimetype};base64,${base64}`,
    imagePublicId: '',
  };
}

/**
 * Submit a finalized photostrip to database/cloud with explicit user permission
 * @route   POST /api/hero-slides
 * @access  Public
 */
export async function submitHeroSlide(req, res, next) {
  try {
    const agreed = req.body?.agreedToTerms === 'true' || req.body?.agreedToTerms === true;
    if (!agreed) {
      return res.status(400).json({
        success: false,
        message: 'You must agree to the Privacy Policy and Terms of Use before saving.',
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Photostrip image file is required.',
      });
    }

    const title = typeof req.body?.title === 'string' && req.body.title.trim()
      ? req.body.title.trim().slice(0, 60)
      : 'Community Shot';
    const caption = typeof req.body?.caption === 'string' && req.body.caption.trim()
      ? req.body.caption.trim().slice(0, 100)
      : 'Captured on Foto Booth';
    const authorName = typeof req.body?.authorName === 'string' && req.body.authorName.trim()
      ? req.body.authorName.trim().slice(0, 60)
      : 'Anonymous';

    const uploaded = await uploadHeroSlideImage(req.file);

    const created = await HeroSlide.create({
      imageUrl: uploaded.imageUrl,
      imagePublicId: uploaded.imagePublicId,
      title,
      caption,
      authorName,
      agreedToTerms: true,
      showOnHero: false,
      status: 'unread',
    });

    const unreadCount = await getActiveUnreadCount();
    emitAdminNotification('hero_slide_notification', {
      slide: created,
      unreadCount,
    });

    return res.status(201).json({
      success: true,
      message: 'Photostrip saved! An admin can now feature it on the homepage.',
      data: created,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Fetch admin-approved photostrips for the Hero coverflow section
 * @route   GET /api/hero-slides/public
 * @access  Public
 */
export async function getPublicHeroSlides(req, res, next) {
  try {
    const items = await HeroSlide.find({ showOnHero: true })
      .sort({ createdAt: -1 })
      .limit(12)
      .lean();

    return res.json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
}

/**
 * Fetch all user-submitted photostrips for Admin Dashboard management
 * @route   GET /api/hero-slides/admin
 * @access  Private (Admin only -> protectRoute, requireAdmin)
 */
export async function getAllHeroSlidesAdmin(req, res, next) {
  try {
    const items = await HeroSlide.find()
      .sort({ createdAt: -1 })
      .lean();

    return res.json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
}

/**
 * Toggle whether a user-submitted photostrip is displayed in the Hero section
 * @route   PATCH /api/hero-slides/:id/hero
 * @access  Private (Admin only -> protectRoute, requireAdmin)
 */
export async function toggleHeroSlideVisibility(req, res, next) {
  try {
    const { showOnHero } = req.body;
    const updated = await HeroSlide.findByIdAndUpdate(
      req.params.id,
      { showOnHero: Boolean(showOnHero) },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Photostrip not found' });
    }

    return res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
}

/**
 * Delete a submitted photostrip (plus Cloudinary asset if present)
 * @route   DELETE /api/hero-slides/:id
 * @access  Private (Admin only -> protectRoute, requireAdmin)
 */
export async function deleteHeroSlide(req, res, next) {
  try {
    const item = await HeroSlide.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Photostrip not found' });
    }

    if (item.imagePublicId && hasCloudinaryConfig()) {
      await cloudinary.uploader.destroy(item.imagePublicId).catch(() => {});
    }

    await item.deleteOne();
    emitAdminNotification('hero_slide_notification_sync', {
      unreadCount: await getActiveUnreadCount(),
    });
    return res.json({ success: true, message: 'Photostrip deleted' });
  } catch (error) {
    next(error);
  }
}

/**
 * Fetch recent cloud photostrip notifications & unread count for AdminHeader bell modal
 * @route   GET /api/hero-slides/notifications
 * @access  Private (Admin only -> protectRoute, requireAdmin)
 */
export async function getHeroSlideNotifications(req, res, next) {
  try {
    const limit = Math.min(25, Math.max(1, Number(req.query.limit) || 10));
    const activeFilter = { notificationDismissed: { $ne: true } };
    const [items, unreadCount] = await Promise.all([
      HeroSlide.find(activeFilter).sort({ createdAt: -1 }).limit(limit).lean(),
      HeroSlide.countDocuments({ ...activeFilter, status: 'unread' }),
    ]);

    return res.json({
      success: true,
      data: items,
      unreadCount,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Update read/unread status on a submitted photostrip notification
 * @route   PATCH /api/hero-slides/:id/status
 * @access  Private (Admin only -> protectRoute, requireAdmin)
 */
export async function updateHeroSlideNotificationStatus(req, res, next) {
  try {
    const { status } = req.body;
    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${VALID_STATUSES.join(', ')}`,
      });
    }

    const updated = await HeroSlide.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Photostrip not found' });
    }

    emitAdminNotification('hero_slide_notification_sync', {
      unreadCount: await getActiveUnreadCount(),
    });

    return res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
}

/**
 * Mark all unread cloud photostrip notifications as read
 * @route   PATCH /api/hero-slides/notifications/read-all
 * @access  Private (Admin only -> protectRoute, requireAdmin)
 */
export async function markAllHeroSlidesRead(req, res, next) {
  try {
    await HeroSlide.updateMany(
      { status: 'unread', notificationDismissed: { $ne: true } },
      { $set: { status: 'read' } }
    );
    emitAdminNotification('hero_slide_notification_sync', { unreadCount: 0 });
    return res.json({ success: true, unreadCount: 0 });
  } catch (error) {
    next(error);
  }
}

/**
 * Remove a photostrip from the AdminHeader notification list without deleting the photostrip itself
 * @route   DELETE /api/hero-slides/notifications/:id
 * @access  Private (Admin only -> protectRoute, requireAdmin)
 */
export async function dismissHeroSlideNotification(req, res, next) {
  try {
    const updated = await HeroSlide.findByIdAndUpdate(
      req.params.id,
      { notificationDismissed: true, status: 'read' },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Photostrip not found' });
    }

    emitAdminNotification('hero_slide_notification_sync', {
      unreadCount: await getActiveUnreadCount(),
    });

    return res.json({ success: true, message: 'Notification removed' });
  } catch (error) {
    next(error);
  }
}
