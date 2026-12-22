import mongoose from 'mongoose';

/**
 * User-submitted finalized 9:16 photostrip saved to cloud/database
 * with explicit user consent, controllable by Admin for Hero section display.
 */
const heroSlideSchema = new mongoose.Schema(
  {
    imageUrl: {
      type: String,
      required: true,
    },
    imagePublicId: {
      type: String,
      default: '',
    },
    title: {
      type: String,
      trim: true,
      maxlength: 60,
      default: 'Community Shot',
    },
    caption: {
      type: String,
      trim: true,
      maxlength: 100,
      default: 'Captured on Foto Booth',
    },
    authorName: {
      type: String,
      trim: true,
      maxlength: 60,
      default: 'Anonymous',
    },
    agreedToTerms: {
      type: Boolean,
      required: true,
      default: false,
    },
    showOnHero: {
      type: Boolean,
      default: false,
      index: true,
    },
    status: {
      type: String,
      enum: ['unread', 'read'],
      default: 'unread',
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

heroSlideSchema.index({ showOnHero: 1, createdAt: -1 });

const HeroSlide = mongoose.model('HeroSlide', heroSlideSchema);

export default HeroSlide;
