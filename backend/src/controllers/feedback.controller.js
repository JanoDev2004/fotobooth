import crypto from 'crypto';
import Feedback from '../models/feedback.model.js';

const VALID_STATUSES = ['unread', 'read'];
const VALID_DOWNLOAD_TYPES = ['strip-only', 'with-background', 'website'];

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

    const created = await Feedback.create({
      anonymousUserId,
      rating: Math.round(rawRating),
      message: message.slice(0, 1500),
      downloadType,
      status: 'unread',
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
    return res.json({ success: true, message: 'Feedback deleted' });
  } catch (error) {
    next(error);
  }
}
