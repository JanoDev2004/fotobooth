import crypto from 'crypto';
import Feedback from '../models/feedback.model.js';
import { getIO } from '../config/socket.js';
import cloudinary, { uploadBufferToCloudinary } from '../config/cloudinary.js';

const VALID_STATUSES = ['unread', 'read'];
const VALID_DOWNLOAD_TYPES = ['strip-only', 'with-background', 'website', 'recommendation'];

async function getActiveUnreadCount() {
  return Feedback.countDocuments({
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

async function uploadFeedbackAttachmentFile(file) {
  if (!file) {
    return { attachmentUrl: '', attachmentPublicId: '', attachmentName: '', attachmentType: '' };
  }

  const attachmentName = typeof file.originalname === 'string' ? file.originalname.slice(0, 160) : 'attachment';
  const attachmentType = typeof file.mimetype === 'string' ? file.mimetype.slice(0, 80) : '';

  if (hasCloudinaryConfig()) {
    const isPdf = file.mimetype === 'application/pdf';
    const uploaded = await uploadBufferToCloudinary(file.buffer, {
      folder: 'fotobooth/feedback',
      resource_type: isPdf ? 'raw' : 'image',
    });
    return {
      attachmentUrl: uploaded.secure_url,
      attachmentPublicId: uploaded.public_id,
      attachmentName,
      attachmentType,
    };
  }

  const base64 = file.buffer.toString('base64');
  return {
    attachmentUrl: `data:${file.mimetype};base64,${base64}`,
    attachmentPublicId: '',
    attachmentName,
    attachmentType,
  };
}

/** Generates a random anonymous user ID such as "User-A4F9C2". */
function generateAnonymousUserId() {
  return `User-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

/**
 * Submit anonymous post-download feedback (rating + message only, auto random user ID)
 * @route   POST /api/feedback
 * @access  Public
 */
export async function createFeedback(req, res, next) {
  try {
    const rawRating = Number(req.body?.rating);
    const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim().slice(0, 80) : '';
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    const downloadType = VALID_DOWNLOAD_TYPES.includes(req.body?.downloadType)
      ? req.body.downloadType
      : 'with-background';

    if (!Number.isFinite(rawRating) || rawRating < 1 || rawRating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5',
      });
    }

    const rawAnonId = typeof req.body?.anonymousUserId === 'string' ? req.body.anonymousUserId.trim() : '';
    const anonymousUserId = rawAnonId ? rawAnonId.slice(0, 40) : generateAnonymousUserId();

    const attachmentMeta = await uploadFeedbackAttachmentFile(req.file);

    const created = await Feedback.create({
      anonymousUserId,
      fullName,
      rating: Math.round(rawRating),
      message: message.slice(0, 1500),
      downloadType,
      ...attachmentMeta,
      status: 'unread',
    });

    const unreadCount = await getActiveUnreadCount();
    emitAdminNotification('feedback_notification', {
      feedback: created,
      unreadCount,
    });

    return res.status(201).json({
      success: true,
      message: 'Thank you for rating your experience!',
      data: created,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Fetch recent anonymous feedback entries (public summary without internal filters)
 * @route   GET /api/feedback/public
 * @access  Public
 */
export async function getPublicRecommendations(req, res, next) {
  try {
    const items = await Feedback.find()
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();

    return res.json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
}

/**
 * List all anonymous feedback entries for Admin table view with filters and counts
 * @route   GET /api/feedback
 * @access  Private (Admin only -> protectRoute, requireAdmin)
 */
export async function getAllFeedback(req, res, next) {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== 'all' && VALID_STATUSES.includes(req.query.status)) {
      filter.status = req.query.status;
    }
    if (req.query.search && typeof req.query.search === 'string') {
      const escaped = req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { anonymousUserId: { $regex: escaped, $options: 'i' } },
        { fullName: { $regex: escaped, $options: 'i' } },
        { message: { $regex: escaped, $options: 'i' } },
      ];
    }

    const [items, statusAgg] = await Promise.all([
      Feedback.find(filter).sort({ createdAt: -1 }).lean(),
      Feedback.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    ]);

    const counts = statusAgg.reduce((acc, row) => {
      acc[row._id] = row.count;
      return acc;
    }, {});

    return res.json({
      success: true,
      data: items,
      counts,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Update review status on an anonymous feedback entry
 * @route   PATCH /api/feedback/:id/status
 * @access  Private (Admin only -> protectRoute, requireAdmin)
 */
export async function updateFeedbackStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${VALID_STATUSES.join(', ')}`,
      });
    }

    const updated = await Feedback.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Feedback not found' });
    }

    emitAdminNotification('feedback_notification_sync', {
      unreadCount: await getActiveUnreadCount(),
    });

    return res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
}

/**
 * Fetch featured anonymous feedback entries to display on the public Home Page
 * @route   GET /api/feedback/featured
 * @access  Public
 */
export async function getFeaturedFeedback(req, res, next) {
  try {
    const items = await Feedback.find({ isFeatured: true })
      .sort({ updatedAt: -1, createdAt: -1 })
      .limit(12)
      .lean();

    return res.json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
}

/**
 * Fetch recent user feedback notifications & unread count for AdminHeader bell modal
 * @route   GET /api/feedback/notifications
 * @access  Private (Admin only -> protectRoute, requireAdmin)
 */
export async function getFeedbackNotifications(req, res, next) {
  try {
    const limit = Math.min(25, Math.max(1, Number(req.query.limit) || 10));
    const activeFilter = { notificationDismissed: { $ne: true } };
    const [items, unreadCount] = await Promise.all([
      Feedback.find(activeFilter).sort({ createdAt: -1 }).limit(limit).lean(),
      Feedback.countDocuments({ ...activeFilter, status: 'unread' }),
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
 * Mark all unread feedback notifications as read
 * @route   PATCH /api/feedback/notifications/read-all
 * @access  Private (Admin only -> protectRoute, requireAdmin)
 */
export async function markAllFeedbackRead(req, res, next) {
  try {
    await Feedback.updateMany(
      { status: 'unread', notificationDismissed: { $ne: true } },
      { $set: { status: 'read' } }
    );
    emitAdminNotification('feedback_notification_sync', { unreadCount: 0 });
    return res.json({ success: true, unreadCount: 0 });
  } catch (error) {
    next(error);
  }
}

/**
 * Remove a feedback item from the AdminHeader notification list without deleting the feedback itself
 * @route   DELETE /api/feedback/notifications/:id
 * @access  Private (Admin only -> protectRoute, requireAdmin)
 */
export async function dismissFeedbackNotification(req, res, next) {
  try {
    const updated = await Feedback.findByIdAndUpdate(
      req.params.id,
      { notificationDismissed: true, status: 'read' },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Feedback not found' });
    }

    emitAdminNotification('feedback_notification_sync', {
      unreadCount: await getActiveUnreadCount(),
    });

    return res.json({ success: true, message: 'Notification removed' });
  } catch (error) {
    next(error);
  }
}

/**
 * Toggle whether a feedback entry is featured on the public Home Page
 * @route   PATCH /api/feedback/:id/featured
 * @access  Private (Admin only -> protectRoute, requireAdmin)
 */
export async function toggleFeaturedFeedback(req, res, next) {
  try {
    const existing = await Feedback.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Feedback not found' });
    }

    const nextFeatured =
      typeof req.body?.isFeatured === 'boolean' ? req.body.isFeatured : !existing.isFeatured;
    existing.isFeatured = nextFeatured;
    await existing.save();

    return res.json({ success: true, data: existing });
  } catch (error) {
    next(error);
  }
}

/**
 * Delete a feedback entry by ID
 * @route   DELETE /api/feedback/:id
 * @access  Private (Admin only -> protectRoute, requireAdmin)
 */
export async function deleteFeedback(req, res, next) {
  try {
    const deleted = await Feedback.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Feedback not found' });
    }
    if (deleted.attachmentPublicId && hasCloudinaryConfig()) {
      try {
        const isPdf = deleted.attachmentType === 'application/pdf';
        await cloudinary.uploader.destroy(deleted.attachmentPublicId, {
          resource_type: isPdf ? 'raw' : 'image',
        });
      } catch (err) {
        console.warn('Cloudinary cleanup failed for feedback attachment:', err?.message);
      }
    }
    return res.json({ success: true, message: 'Feedback deleted' });
  } catch (error) {
    next(error);
  }
}
