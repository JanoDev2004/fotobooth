import Announcement from '../models/announcement.model.js';
import cloudinary, { uploadBufferToCloudinary } from '../config/cloudinary.js';

const VALID_TAGS = ['Update', 'New Drop', 'Upcoming', 'Event', 'Maintenance'];

function hasCloudinaryConfig() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

async function uploadAnnouncementImage(file) {
  if (!file) return { imageUrl: '', imagePublicId: '' };
  if (hasCloudinaryConfig()) {
    const uploaded = await uploadBufferToCloudinary(file.buffer, {
      folder: 'fotobooth/announcements',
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
 * Fetch published announcements for Homepage section & /announcements page
 * @route   GET /api/announcements
 * @access  Public
 */
export async function getPublishedAnnouncements(req, res, next) {
  try {
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
    const filter = { isPublished: true };
    if (req.query.tag && req.query.tag !== 'All' && VALID_TAGS.includes(req.query.tag)) {
      filter.tag = req.query.tag;
    }

    const items = await Announcement.find(filter)
      .sort({ pinned: -1, createdAt: -1 })
      .limit(limit)
      .lean();

    return res.json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
}

/**
 * Fetch all announcements (including drafts) for Admin panel
 * @route   GET /api/announcements/admin/all
 * @access  Private (Admin only -> protectRoute, requireAdmin)
 */
export async function getAllAnnouncementsAdmin(req, res, next) {
  try {
    const items = await Announcement.find()
      .sort({ pinned: -1, createdAt: -1 })
      .lean();

    return res.json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
}

/**
 * Fetch a single announcement by ID
 * @route   GET /api/announcements/:id
 * @access  Public
 */
export async function getAnnouncementById(req, res, next) {
  try {
    const item = await Announcement.findById(req.params.id).lean();
    if (!item) {
      return res.status(404).json({ success: false, message: 'Announcement not found' });
    }
    return res.json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
}

/**
 * Post a new announcement with optional uploaded image
 * @route   POST /api/announcements
 * @access  Private (Admin only -> protectRoute, requireAdmin)
 */
export async function createAnnouncement(req, res, next) {
  try {
    const { title, content, tag, isPublished, pinned, featured } = req.body;
    if (!title?.trim() || !content?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Announcement title and content are required',
      });
    }

    let imageUrl = typeof req.body.imageUrl === 'string' ? req.body.imageUrl.trim() : '';
    let imagePublicId = '';

    if (req.file) {
      const uploaded = await uploadAnnouncementImage(req.file);
      imageUrl = uploaded.imageUrl;
      imagePublicId = uploaded.imagePublicId;
    }

    const created = await Announcement.create({
      title: title.trim(),
      content: content.trim(),
      tag: VALID_TAGS.includes(tag) ? tag : 'Update',
      imageUrl,
      imagePublicId,
      isPublished: isPublished === 'false' || isPublished === false ? false : true,
      pinned: pinned === 'true' || pinned === true,
      featured: featured === 'true' || featured === true,
      publishedAt: new Date(),
      createdBy: req.user?._id || null,
    });

    return res.status(201).json({ success: true, data: created });
  } catch (error) {
    next(error);
  }
}

/**
 * Edit an announcement (and optionally replace or remove its image)
 * @route   PUT /api/announcements/:id
 * @access  Private (Admin only -> protectRoute, requireAdmin)
 */
export async function updateAnnouncement(req, res, next) {
  try {
    const existing = await Announcement.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Announcement not found' });
    }

    const { title, content, tag, isPublished, pinned, featured, removeImage } = req.body;

    if (req.file) {
      if (existing.imagePublicId && hasCloudinaryConfig()) {
        await cloudinary.uploader.destroy(existing.imagePublicId).catch(() => {});
      }
      const uploaded = await uploadAnnouncementImage(req.file);
      existing.imageUrl = uploaded.imageUrl;
      existing.imagePublicId = uploaded.imagePublicId;
    } else if (removeImage === 'true' || removeImage === true) {
      if (existing.imagePublicId && hasCloudinaryConfig()) {
        await cloudinary.uploader.destroy(existing.imagePublicId).catch(() => {});
      }
      existing.imageUrl = '';
      existing.imagePublicId = '';
    }

    if (typeof title === 'string' && title.trim()) existing.title = title.trim();
    if (typeof content === 'string' && content.trim()) existing.content = content.trim();
    if (VALID_TAGS.includes(tag)) existing.tag = tag;
    if (isPublished !== undefined) {
      existing.isPublished = !(isPublished === 'false' || isPublished === false);
    }
    if (pinned !== undefined) {
      existing.pinned = pinned === 'true' || pinned === true;
    }
    if (featured !== undefined) {
      existing.featured = featured === 'true' || featured === true;
    }

    await existing.save();
    return res.json({ success: true, data: existing });
  } catch (error) {
    next(error);
  }
}

/**
 * Delete an announcement (plus clean up Cloudinary asset if present)
 * @route   DELETE /api/announcements/:id
 * @access  Private (Admin only -> protectRoute, requireAdmin)
 */
export async function deleteAnnouncement(req, res, next) {
  try {
    const item = await Announcement.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Announcement not found' });
    }

    if (item.imagePublicId && hasCloudinaryConfig()) {
      await cloudinary.uploader.destroy(item.imagePublicId).catch(() => {});
    }

    await item.deleteOne();
    return res.json({ success: true, message: 'Announcement deleted' });
  } catch (error) {
    next(error);
  }
}
