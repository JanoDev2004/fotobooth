import mongoose from 'mongoose';

const sessionSchema = new mongoose.Schema(
  {
    sessionId: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    layout: {
      type: String,
      enum: ['2-frame', '3-frame', '4-frame', 'custom'],
      default: '4-frame'
    },
    status: {
      type: String,
      enum: ['active', 'capturing', 'editing', 'completed', 'cancelled'],
      default: 'active'
    },
    photoCount: {
      type: Number,
      default: 0
    },
    templateId: {
      type: String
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

export const Session = mongoose.model('Session', sessionSchema);
