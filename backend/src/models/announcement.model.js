import mongoose from 'mongoose';

/**
 * Announcement Model
 * Admin-managed posts informing users about what happened (updates/new drops)
 * and what will happen (upcoming features/events/maintenance) on the website.
 */
const announcementSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 4000,
    },
    tag: {
      type: String,
      enum: ['Update', 'New Drop', 'Upcoming', 'Event', 'Maintenance'],
      default: 'Update',
    },
    imageUrl: {
      type: String,
      default: '',
    },
    // Cloudinary public_id used to remove old assets on edit or delete
    imagePublicId: {
      type: String,
      default: '',
    },
    isPublished: {
      type: Boolean,
      default: true,
      index: true,
    },
    pinned: {
      type: Boolean,
      default: false,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    publishedAt: {
      type: Date,
      default: Date.now,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

announcementSchema.index({ isPublished: 1, pinned: -1, createdAt: -1 });

const Announcement = mongoose.model('Announcement', announcementSchema);

export default Announcement;
