import crypto from 'crypto';

/**
 * Analytics Utility Helpers
 * Ready-to-use helpers and implementation notes for analytics.controller.js.
 */

/**
 * Returns today's calendar key in "YYYY-MM-DD" format (UTC or local server date).
 * Use this for DailyVisitor.dateKey and PageEvent.dateKey so daily user counts group consistently.
 */
export function getTodayDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Normalizes a route path so "/booth/" and "/booth?step=1" aggregate under "/booth".
 */
export function normalizePagePath(rawPath = '/') {
  if (!rawPath || typeof rawPath !== 'string') return '/';
  const withoutQuery = rawPath.split('?')[0].split('#')[0].trim();
  if (!withoutQuery || withoutQuery === '/') return '/';
  return withoutQuery.endsWith('/') ? withoutQuery.slice(0, -1) : withoutQuery;
}

/**
 * Builds an ordered list of YYYY-MM-DD date keys for the past `days` days (oldest -> today).
 * Helpful when filling zero-visit days in your admin daily users chart!
 */
export function buildDateRangeKeys(days = 7) {
  const keys = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    keys.push(getTodayDateKey(d));
  }
  return keys;
}

/**
 * Fallback visitor identifier when the client does not send a visitorId.
 * Hashes IP + User-Agent so raw IP addresses are not stored in the database.
 */
export function resolveVisitorId(req) {
  const bodyVisitor = req.body?.visitorId;
  if (typeof bodyVisitor === 'string' && bodyVisitor.trim()) {
    return bodyVisitor.trim().slice(0, 80);
  }
  const raw = `${req.ip || 'unknown'}-${req.headers['user-agent'] || ''}`;
  return `anon_${crypto.createHash('sha256').update(raw).digest('hex').slice(0, 20)}`;
}
