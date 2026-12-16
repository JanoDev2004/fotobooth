import { DailyVisitor, PageEvent } from '../models/analytics.model.js';
import {
  getTodayDateKey,
  normalizePagePath,
  buildDateRangeKeys,
  resolveVisitorId,
} from '../utils/analytics.util.js';

/**
 * Track a user opening ('enter') or leaving ('leave') a page
 * @route   POST /api/analytics/track
 * @access  Public
 */
export async function trackPageEvent(req, res, next) {
  try {
    const dateKey = getTodayDateKey();
    const visitorId = resolveVisitorId(req);
    const path = normalizePagePath(req.body?.path || '/');
    const eventType = req.body?.eventType === 'leave' ? 'leave' : 'enter';
    const durationMs = Math.max(0, Number(req.body?.durationMs) || 0);
    const sessionId = String(req.body?.sessionId || '');
    const referrer = String(req.body?.referrer || '');

    if (path.startsWith('/admin')) {
      return res.status(200).json({ success: true, skipped: true });
    }

    await DailyVisitor.findOneAndUpdate(
      { dateKey, visitorId },
      {
        $setOnInsert: { firstSeenAt: new Date() },
        $set: {
          lastSeenAt: new Date(),
          lastPath: path,
          userAgent: String(req.headers['user-agent'] || '').slice(0, 300),
        },
        $inc: { visitCount: eventType === 'enter' ? 1 : 0 },
      },
      { upsert: true, new: true }
    );

    await PageEvent.create({
      dateKey,
      visitorId,
      sessionId,
      path,
      eventType,
      durationMs,
      referrer,
    });

    return res.status(201).json({ success: true });
  } catch (error) {
    next(error);
  }
}

/**
 * Get everyday visitor counts + most opened & most left pages for Admin Dashboard
 * @route   GET /api/analytics/summary
 * @access  Private (Admin only -> protectRoute, requireAdmin)
 */
export async function getAnalyticsSummary(req, res, next) {
  try {
    const days = Math.min(90, Math.max(1, Number(req.query.days) || 7));
    const dateKeys = buildDateRangeKeys(days);
    const todayKey = getTodayDateKey();

    const [dailyCounts, pageStats] = await Promise.all([
      DailyVisitor.aggregate([
        { $match: { dateKey: { $in: dateKeys } } },
        {
          $group: {
            _id: '$dateKey',
            uniqueUsers: { $sum: 1 },
            opens: { $sum: '$visitCount' },
          },
        },
      ]),
      PageEvent.aggregate([
        { $match: { dateKey: { $in: dateKeys } } },
        {
          $group: {
            _id: '$path',
            opens: { $sum: { $cond: [{ $eq: ['$eventType', 'enter'] }, 1, 0] } },
            leaves: { $sum: { $cond: [{ $eq: ['$eventType', 'leave'] }, 1, 0] } },
            avgDurationMs: {
              $avg: { $cond: [{ $eq: ['$eventType', 'leave'] }, '$durationMs', null] },
            },
          },
        },
        { $sort: { opens: -1 } },
      ]),
    ]);

    const dailySeries = dateKeys.map((dateKey) => {
      const found = dailyCounts.find((d) => d._id === dateKey);
      const [, month, day] = dateKey.split('-');
      return {
        dateKey,
        label: `${month}/${day}`,
        uniqueUsers: found?.uniqueUsers || 0,
        opens: found?.opens || 0,
      };
    });

    const pageBreakdown = pageStats.map((row) => ({
      path: row._id,
      opens: row.opens,
      leaves: row.leaves,
      avgDurationSec: row.avgDurationMs ? Math.round(row.avgDurationMs / 1000) : 0,
    }));

    const todayUsers = dailySeries.find((d) => d.dateKey === todayKey)?.uniqueUsers || 0;
    const totalUniqueVisitsRange = dailySeries.reduce((acc, d) => acc + d.uniqueUsers, 0);
    const topOpenedPages = [...pageBreakdown].sort((a, b) => b.opens - a.opens);
    const topLeftPages = [...pageBreakdown].sort((a, b) => b.leaves - a.leaves);

    return res.json({
      success: true,
      data: {
        todayUsers,
        totalUniqueVisitsRange,
        dailySeries,
        topOpenedPages,
        topLeftPages,
        pageBreakdown,
      },
    });
  } catch (error) {
    next(error);
  }
}
