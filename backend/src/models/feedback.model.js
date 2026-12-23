import mongoose from 'mongoose';

/**
 * Anonymous Post-Download Feedback Model
 * Submitted after downloading a photostrip (strip-only or with-background) or via website,
 * containing only a star rating, feedback message, and a system-generated random user ID.
 */
const feedbackSchema = new mongoose.Schema(
  {
    anonymousUserId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    fullName: {
      type: String,
      trim: true,
      maxlength: 80,
      default: '',
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    message: {
      type: String,
      trim: true,
      maxlength: 1500,
      default: '',
    },
    downloadType: {
      type: String,
      enum: ['strip-only', 'with-background', 'website', 'recommendation'],
      default: 'with-background',
    },
    attachmentUrl: {
      type: String,
      default: '',
    },
    attachmentPublicId: {
      type: String,
      default: '',
    },
    attachmentName: {
      type: String,
      trim: true,
      maxlength: 160,
      default: '',
    },
    attachmentType: {
      type: String,
      trim: true,
      maxlength: 80,
      default: '',
    },
    status: {
      type: String,
      enum: ['unread', 'read'],
      default: 'unread',
      index: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    notificationDismissed: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

feedbackSchema.index({ status: 1, createdAt: -1 });

const Feedback = mongoose.model('Feedback', feedbackSchema);

export default Feedback;
