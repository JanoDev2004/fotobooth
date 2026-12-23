import { create } from 'zustand';
import axiosInstance from '../lib/axios';

const FEEDBACK_STORAGE_KEY = 'fotobooth_feedback_v2';

function generateRandomAnonymousId() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `User-${suffix}`;
}

function loadFeedback() {
  try {
    const raw = localStorage.getItem(FEEDBACK_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return [];
}

function saveFeedback(items) {
  try {
    localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(items));
  } catch {}
}

export const useFeedbackStore = create((set, get) => {
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', (e) => {
      if (e.key === FEEDBACK_STORAGE_KEY) {
        set({ feedbackItems: loadFeedback() });
      }
    });
  }

  return {
    feedbackItems: loadFeedback(),
    featuredItems: loadFeedback().filter((f) => Boolean(f.isFeatured)),
    notifications: [],
    unreadNotificationCount: 0,
    notificationsLoading: false,
    loading: false,

    fetchFeedbackNotifications: async (limit = 10) => {
      set({ notificationsLoading: true });
      try {
        const res = await axiosInstance.get(`/feedback/notifications?limit=${limit}`);
        const list = Array.isArray(res.data?.data) ? res.data.data : [];
        const unreadCount = Number(res.data?.unreadCount) || 0;
        set({
          notifications: list,
          unreadNotificationCount: unreadCount,
          notificationsLoading: false,
        });
        return { items: list, unreadCount };
      } catch (err) {
        const local = get().feedbackItems.slice(0, limit);
        const localUnread = get().feedbackItems.filter((f) => f.status === 'unread').length;
        set({
          notifications: local,
          unreadNotificationCount: localUnread,
          notificationsLoading: false,
        });
        return { items: local, unreadCount: localUnread };
      }
    },

    markNotificationAsRead: async (id) => {
      const target = get().notifications.find((n) => n._id === id);
      const wasUnread = target?.status === 'unread';
      const nextNotifications = get().notifications.map((n) =>
        n._id === id ? { ...n, status: 'read' } : n
      );
      set({
        notifications: nextNotifications,
        unreadNotificationCount: wasUnread
          ? Math.max(0, get().unreadNotificationCount - 1)
          : get().unreadNotificationCount,
      });
      await get().updateFeedbackStatus(id, { status: 'read' });
    },

    markAllNotificationsAsRead: async () => {
      const nextNotifications = get().notifications.map((n) => ({ ...n, status: 'read' }));
      const nextFeedback = get().feedbackItems.map((item) => ({ ...item, status: 'read' }));
      saveFeedback(nextFeedback);
      set({
        notifications: nextNotifications,
        feedbackItems: nextFeedback,
        unreadNotificationCount: 0,
      });

      try {
        await axiosInstance.patch('/feedback/notifications/read-all');
      } catch (err) {
        console.warn('PATCH /feedback/notifications/read-all error:', err?.message);
      }
    },

    dismissNotification: async (id) => {
      const nextNotifications = get().notifications.filter((n) => n._id !== id);
      const nextFeedback = get().feedbackItems.map((item) =>
        item._id === id ? { ...item, notificationDismissed: true, status: 'read' } : item
      );
      saveFeedback(nextFeedback);
      set({
        notifications: nextNotifications,
        feedbackItems: nextFeedback,
        unreadNotificationCount: nextNotifications.filter((n) => n.status === 'unread').length,
      });

      try {
        await axiosInstance.delete(`/feedback/notifications/${id}`);
      } catch (err) {
        console.warn('DELETE /feedback/notifications error:', err?.message);
      }
    },

    receiveRealtimeNotification: ({ feedback, unreadCount } = {}) => {
      if (!feedback?._id) return;
      const existingNotifs = get().notifications.filter((n) => n._id !== feedback._id);
      const nextNotifications = [feedback, ...existingNotifs].slice(0, 25);

      const existingItems = get().feedbackItems.filter((f) => f._id !== feedback._id);
      const nextItems = [feedback, ...existingItems];
      saveFeedback(nextItems);

      set({
        notifications: nextNotifications,
        feedbackItems: nextItems,
        unreadNotificationCount:
          typeof unreadCount === 'number'
            ? unreadCount
            : nextNotifications.filter((n) => n.status === 'unread').length,
      });
    },

    fetchFeaturedFeedback: async () => {
      try {
        const res = await axiosInstance.get('/feedback/featured');
        const list = Array.isArray(res.data?.data) ? res.data.data : [];
        set({ featuredItems: list });
        return list;
      } catch {
        const localFeatured = loadFeedback().filter((f) => Boolean(f.isFeatured));
        set({ featuredItems: localFeatured });
        return localFeatured;
      }
    },

    fetchFeedback: async () => {
      set({ loading: true });
      try {
        const res = await axiosInstance.get('/feedback');
        const list = Array.isArray(res.data?.data) ? res.data.data : [];
        saveFeedback(list);
        set({ feedbackItems: list, loading: false });
        return list;
      } catch (err) {
        // If 401 (e.g. session not authenticated on backend yet), fallback to public endpoint
        if (err.response?.status === 401 || err.response?.status === 403) {
          try {
            const pubRes = await axiosInstance.get('/feedback/public');
            const list = Array.isArray(pubRes.data?.data) ? pubRes.data.data : [];
            saveFeedback(list);
            set({ feedbackItems: list, loading: false });
            return list;
          } catch {}
        }
        const local = loadFeedback();
        set({ feedbackItems: local, loading: false });
        return local;
      }
    },

    submitFeedback: async ({
      rating = 5,
      fullName = '',
      message = '',
      downloadType = 'with-background',
      turnstileToken = '',
      attachmentFile = null,
      attachmentPreviewUrl = '',
    }) => {
      const cleanRating = Math.min(5, Math.max(1, Math.round(Number(rating) || 5)));
      const cleanFullName = typeof fullName === 'string' ? fullName.trim().slice(0, 80) : '';
      const cleanMessage = typeof message === 'string' ? message.trim() : '';
      const tempId = `fb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const fallbackAnonId = generateRandomAnonymousId();

      const optimistic = {
        _id: tempId,
        anonymousUserId: fallbackAnonId,
        fullName: cleanFullName,
        rating: cleanRating,
        message: cleanMessage,
        downloadType,
        attachmentUrl: attachmentPreviewUrl || '',
        attachmentName: attachmentFile?.name || '',
        attachmentType: attachmentFile?.type || '',
        status: 'unread',
        isFeatured: false,
        createdAt: new Date().toISOString(),
      };

      const optimisticList = [optimistic, ...get().feedbackItems];
      saveFeedback(optimisticList);
      set({ feedbackItems: optimisticList });

      try {
        let res;
        if (attachmentFile) {
          const formData = new FormData();
          formData.append('rating', String(cleanRating));
          formData.append('fullName', cleanFullName);
          formData.append('message', cleanMessage);
          formData.append('downloadType', downloadType);
          if (turnstileToken) formData.append('turnstileToken', turnstileToken);
          formData.append('attachment', attachmentFile);

          res = await axiosInstance.post('/feedback', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });
        } else {
          res = await axiosInstance.post('/feedback', {
            rating: cleanRating,
            fullName: cleanFullName,
            message: cleanMessage,
            downloadType,
            turnstileToken,
          });
        }
        const created = res.data?.data;
        if (created?._id) {
          const synced = get().feedbackItems.map((item) => (item._id === tempId ? created : item));
          saveFeedback(synced);
          set({ feedbackItems: synced });
          return created;
        }
      } catch (err) {
        console.warn('POST /feedback backend fallback to localStorage:', err?.message);
      }

      return optimistic;
    },

    updateFeedbackStatus: async (id, { status }) => {
      const prevList = get().feedbackItems;
      const next = prevList.map((item) =>
        item._id === id
          ? {
              ...item,
              ...(status ? { status } : {}),
              updatedAt: new Date().toISOString(),
            }
          : item
      );
      const nextNotifications = get().notifications.map((n) =>
        n._id === id && status ? { ...n, status } : n
      );
      saveFeedback(next);
      set({
        feedbackItems: next,
        notifications: nextNotifications,
        unreadNotificationCount: nextNotifications.filter((n) => n.status === 'unread').length,
      });

      try {
        const res = await axiosInstance.patch(`/feedback/${id}/status`, { status });
        const updated = res.data?.data;
        if (updated?._id) {
          const synced = get().feedbackItems.map((item) => (item._id === id ? updated : item));
          const syncedNotifs = get().notifications.map((n) => (n._id === id ? updated : n));
          saveFeedback(synced);
          set({
            feedbackItems: synced,
            notifications: syncedNotifs,
            unreadNotificationCount: syncedNotifs.filter((n) => n.status === 'unread').length,
          });
        }
      } catch (err) {
        console.warn('PATCH /feedback status error:', err?.message);
      }
    },

    toggleFeaturedFeedback: async (id, nextFeatured) => {
      const prevList = get().feedbackItems;
      const target = prevList.find((item) => item._id === id);
      const isFeatured =
        typeof nextFeatured === 'boolean' ? nextFeatured : !Boolean(target?.isFeatured);

      const next = prevList.map((item) =>
        item._id === id ? { ...item, isFeatured, updatedAt: new Date().toISOString() } : item
      );
      saveFeedback(next);
      set({
        feedbackItems: next,
        featuredItems: next.filter((f) => Boolean(f.isFeatured)),
      });

      try {
        const res = await axiosInstance.patch(`/feedback/${id}/featured`, { isFeatured });
        const updated = res.data?.data;
        if (updated?._id) {
          const synced = get().feedbackItems.map((item) => (item._id === id ? updated : item));
          saveFeedback(synced);
          set({
            feedbackItems: synced,
            featuredItems: synced.filter((f) => Boolean(f.isFeatured)),
          });
        }
      } catch (err) {
        console.warn('PATCH /feedback featured error:', err?.message);
      }
    },

    deleteFeedback: async (id) => {
      const next = get().feedbackItems.filter((item) => item._id !== id);
      const nextNotifications = get().notifications.filter((n) => n._id !== id);
      saveFeedback(next);
      set({
        feedbackItems: next,
        featuredItems: next.filter((f) => Boolean(f.isFeatured)),
        notifications: nextNotifications,
        unreadNotificationCount: nextNotifications.filter((n) => n.status === 'unread').length,
      });

      try {
        await axiosInstance.delete(`/feedback/${id}`);
      } catch (err) {
        console.warn('DELETE /feedback error:', err?.message);
      }
    },
  };
});
