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
    loading: false,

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

    submitFeedback: async ({ rating = 5, message = '', downloadType = 'with-background', turnstileToken = '' }) => {
      const cleanRating = Math.min(5, Math.max(1, Math.round(Number(rating) || 5)));
      const cleanMessage = typeof message === 'string' ? message.trim() : '';
      const tempId = `fb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const fallbackAnonId = generateRandomAnonymousId();

      const optimistic = {
        _id: tempId,
        anonymousUserId: fallbackAnonId,
        rating: cleanRating,
        message: cleanMessage,
        downloadType,
        status: 'unread',
        isFeatured: false,
        createdAt: new Date().toISOString(),
      };

      const optimisticList = [optimistic, ...get().feedbackItems];
      saveFeedback(optimisticList);
      set({ feedbackItems: optimisticList });

      try {
        const res = await axiosInstance.post('/feedback', {
          rating: cleanRating,
          message: cleanMessage,
          downloadType,
          turnstileToken,
        });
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
      saveFeedback(next);
      set({ feedbackItems: next });

      try {
        const res = await axiosInstance.patch(`/feedback/${id}/status`, { status });
        const updated = res.data?.data;
        if (updated?._id) {
          const synced = get().feedbackItems.map((item) => (item._id === id ? updated : item));
          saveFeedback(synced);
          set({ feedbackItems: synced });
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
      saveFeedback(next);
      set({
        feedbackItems: next,
        featuredItems: next.filter((f) => Boolean(f.isFeatured)),
      });

      try {
        await axiosInstance.delete(`/feedback/${id}`);
      } catch (err) {
        console.warn('DELETE /feedback error:', err?.message);
      }
    },
  };
});
