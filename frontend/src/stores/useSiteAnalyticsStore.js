import { create } from 'zustand';
import axiosInstance from '../lib/axios';

const ANALYTICS_STORAGE_KEY = 'fotobooth_site_analytics_v1';
const VISITOR_ID_KEY = 'fotobooth_visitor_id';

export function getDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function normalizeTrackPath(rawPath = '/') {
  if (!rawPath || typeof rawPath !== 'string') return '/';
  const cleaned = rawPath.split('?')[0].split('#')[0].trim();
  if (!cleaned || cleaned === '/') return '/';
  return cleaned.endsWith('/') ? cleaned.slice(0, -1) : cleaned;
}

export function getOrCreateVisitorId() {
  try {
    let vid = localStorage.getItem(VISITOR_ID_KEY);
    if (!vid) {
      vid = `vis_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
      localStorage.setItem(VISITOR_ID_KEY, vid);
    }
    return vid;
  } catch {
    return 'vis_session';
  }
}

function loadAnalytics() {
  try {
    const raw = localStorage.getItem(ANALYTICS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        dailyVisitors: parsed?.dailyVisitors && typeof parsed.dailyVisitors === 'object' ? parsed.dailyVisitors : {},
        pageEvents: Array.isArray(parsed?.pageEvents) ? parsed.pageEvents : [],
      };
    }
  } catch {}
  return { dailyVisitors: {}, pageEvents: [] };
}

function saveAnalytics(data) {
  try {
    const trimmed = {
      dailyVisitors: data.dailyVisitors,
      pageEvents: data.pageEvents.slice(-2500),
    };
    localStorage.setItem(ANALYTICS_STORAGE_KEY, JSON.stringify(trimmed));
  } catch {}
}

export const useSiteAnalyticsStore = create((set, get) => {
  const initial = loadAnalytics();

  if (typeof window !== 'undefined') {
    window.addEventListener('storage', (e) => {
      if (e.key === ANALYTICS_STORAGE_KEY) {
        const reloaded = loadAnalytics();
        set({
          dailyVisitors: reloaded.dailyVisitors,
          pageEvents: reloaded.pageEvents,
        });
      }
    });
  }

  return {
    dailyVisitors: initial.dailyVisitors,
    pageEvents: initial.pageEvents,
    serverSummary: null,

    fetchSummary: async (days = 7) => {
      try {
        const res = await axiosInstance.get(`/analytics/summary?days=${days}`);
        if (res.data?.data) {
          set({ serverSummary: res.data.data });
          return res.data.data;
        }
      } catch {
        // Fallback smoothly to localStorage summary when unauthenticated or offline
      }
      return null;
    },

    trackPageEnter: (rawPath) => {
      const path = normalizeTrackPath(rawPath);
      if (path.startsWith('/admin')) return;

      const dateKey = getDateKey();
      const visitorId = getOrCreateVisitorId();

      const state = get();
      const prevDayVisitors = state.dailyVisitors[dateKey] || [];
      const updatedDayVisitors = prevDayVisitors.includes(visitorId)
        ? prevDayVisitors
        : [...prevDayVisitors, visitorId];

      const eventItem = {
        id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        dateKey,
        visitorId,
        path,
        eventType: 'enter',
        durationMs: 0,
        timestamp: new Date().toISOString(),
      };

      const nextData = {
        dailyVisitors: { ...state.dailyVisitors, [dateKey]: updatedDayVisitors },
        pageEvents: [...state.pageEvents, eventItem],
      };

      saveAnalytics(nextData);
      set(nextData);

      axiosInstance
        .post('/analytics/track', {
          visitorId,
          path,
          eventType: 'enter',
          durationMs: 0,
          referrer: typeof document !== 'undefined' ? document.referrer : '',
        })
        .catch(() => {});
    },

    trackPageLeave: (rawPath, durationMs = 0) => {
      const path = normalizeTrackPath(rawPath);
      if (path.startsWith('/admin')) return;

      const dateKey = getDateKey();
      const visitorId = getOrCreateVisitorId();
      const cleanDuration = Math.max(0, Math.round(durationMs));
      const state = get();

      const eventItem = {
        id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        dateKey,
        visitorId,
        path,
        eventType: 'leave',
        durationMs: cleanDuration,
        timestamp: new Date().toISOString(),
      };

      const nextData = {
        dailyVisitors: state.dailyVisitors,
        pageEvents: [...state.pageEvents, eventItem],
      };

      saveAnalytics(nextData);
      set(nextData);

      const payload = JSON.stringify({
        visitorId,
        path,
        eventType: 'leave',
        durationMs: cleanDuration,
      });

      const trackUrl = `${axiosInstance.defaults.baseURL}/analytics/track`;
      if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
        const blob = new Blob([payload], { type: 'application/json' });
        navigator.sendBeacon(trackUrl, blob);
      } else {
        axiosInstance.post('/analytics/track', JSON.parse(payload)).catch(() => {});
      }
    },

    clearAnalytics: () => {
      const empty = { dailyVisitors: {}, pageEvents: [], serverSummary: null };
      saveAnalytics(empty);
      set(empty);
    },
  };
});

/**
 * Computes everyday visitor counts, most opened pages, and most left pages from local store data.
 */
export function buildAnalyticsSummary(dailyVisitors = {}, pageEvents = [], days = 7) {
  const now = new Date();
  const dateKeys = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    dateKeys.push(getDateKey(d));
  }

  const keySet = new Set(dateKeys);
  const todayKey = getDateKey(now);

  const dailySeries = dateKeys.map((key) => {
    const uniqueUsers = Array.isArray(dailyVisitors[key]) ? dailyVisitors[key].length : 0;
    const opens = pageEvents.filter((e) => e.dateKey === key && e.eventType === 'enter').length;
    const [, m, day] = key.split('-');
    return {
      dateKey: key,
      label: `${m}/${day}`,
      uniqueUsers,
      opens,
    };
  });

  const pageMap = {};
  for (const ev of pageEvents) {
    if (!keySet.has(ev.dateKey)) continue;
    if (!pageMap[ev.path]) {
      pageMap[ev.path] = { path: ev.path, opens: 0, leaves: 0, totalDurationMs: 0, durationSamples: 0 };
    }
    const row = pageMap[ev.path];
    if (ev.eventType === 'enter') {
      row.opens += 1;
    } else if (ev.eventType === 'leave') {
      row.leaves += 1;
      if (ev.durationMs > 0) {
        row.totalDurationMs += ev.durationMs;
        row.durationSamples += 1;
      }
    }
  }

  const pageBreakdown = Object.values(pageMap).map((row) => ({
    path: row.path,
    opens: row.opens,
    leaves: row.leaves,
    avgDurationSec: row.durationSamples > 0 ? Math.round(row.totalDurationMs / row.durationSamples / 1000) : 0,
  }));

  const topOpenedPages = [...pageBreakdown].sort((a, b) => b.opens - a.opens);
  const topLeftPages = [...pageBreakdown].sort((a, b) => b.leaves - a.leaves);
  const todayUsers = Array.isArray(dailyVisitors[todayKey]) ? dailyVisitors[todayKey].length : 0;
  const totalUniqueVisitsRange = dailySeries.reduce((acc, d) => acc + d.uniqueUsers, 0);

  return {
    todayUsers,
    totalUniqueVisitsRange,
    dailySeries,
    topOpenedPages,
    topLeftPages,
    pageBreakdown: topOpenedPages,
  };
}
