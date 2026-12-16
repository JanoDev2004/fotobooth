import mongoose from 'mongoose';

/**
 * DailyVisitor Model
 * Tracks unique daily users (one document per visitorId per calendar date YYYY-MM-DD).
 * Compound unique index { dateKey: 1, visitorId: 1 } lets you count everyday users reliably.
 */
const dailyVisitorSchema = new mongoose.Schema(
  {
    dateKey: {
      type: String,
      required: true,
      index: true, // Format: "YYYY-MM-DD" (e.g., "2026-12-07")
    },
    visitorId: {
      type: String,
      required: true,
      trim: true,
    },
    firstSeenAt: {
      type: Date,
      default: Date.now,
    },
    lastSeenAt: {
      type: Date,
      default: Date.now,
    },
    visitCount: {
      type: Number,
      default: 1,
    },
    lastPath: {
      type: String,
      default: '/',
    },
    userAgent: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

dailyVisitorSchema.index({ dateKey: 1, visitorId: 1 }, { unique: true });

/**
 * PageEvent Model
 * Records every time a user opens ('enter') or leaves ('leave') a page,
 * allowing admin analytics queries for:
 *  - Pages users mostly open (eventType: 'enter')
 *  - Pages users mostly leave from + average duration (eventType: 'leave')
 */
const pageEventSchema = new mongoose.Schema(
  {
    dateKey: {
      type: String,
      required: true,
      index: true,
    },
    visitorId: {
      type: String,
      required: true,
      trim: true,
    },
    sessionId: {
      type: String,
      default: '',
    },
    path: {
      type: String,
      required: true,
      trim: true,
    },
    eventType: {
      type: String,
      enum: ['enter', 'leave'],
      required: true,
    },
    durationMs: {
      type: Number,
      default: 0,
      min: 0,
    },
    referrer: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

pageEventSchema.index({ path: 1, eventType: 1 });
pageEventSchema.index({ dateKey: 1, eventType: 1 });

export const DailyVisitor = mongoose.model('DailyVisitor', dailyVisitorSchema);
export const PageEvent = mongoose.model('PageEvent', pageEventSchema);
