import mongoose from 'mongoose';

const photoSchema = new mongoose.Schema(
  {
    sessionId: {
      type: String,
      required: true,
      index: true
    },
    cloudinaryUrl: {
      type: String,
      required: true
    },
    cloudinaryPublicId: {
      type: String,
      required: true
    },
    format: {
      type: String
    },
    width: {
      type: Number
    },
    height: {
      type: Number
    },
    filterUsed: {
      type: String,
      default: 'normal'
    },
    isFinalStrip: {
      type: Boolean,
      default: false
    },
    metadata: {
      type: Map,
      of: mongoose.Schema.Types.Mixed
    }
  },
  {
    timestamps: true
  }
);

export const Photo = mongoose.model('Photo', photoSchema);
