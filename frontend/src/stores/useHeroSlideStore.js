import { create } from 'zustand';
import axiosInstance from '../lib/axios';

export const useHeroSlideStore = create((set, get) => ({
  publicSlides: [],
  adminSlides: [],
  notifications: [],
  unreadNotificationCount: 0,
  notificationsLoading: false,
  loading: false,
  submitting: false,

  fetchPublicHeroSlides: async () => {
    try {
      const res = await axiosInstance.get('/hero-slides/public');
      const list = Array.isArray(res.data?.data) ? res.data.data : [];
      set({ publicSlides: list });
      return list;
    } catch {
      return [];
    }
  },

  fetchAdminHeroSlides: async () => {
    set({ loading: true });
    try {
      const res = await axiosInstance.get('/hero-slides/admin');
      const list = Array.isArray(res.data?.data) ? res.data.data : [];
      set({ adminSlides: list, loading: false });
      return list;
    } catch (err) {
      set({ loading: false });
      throw err;
    }
  },

  submitHeroSlide: async ({ blob, title, caption, authorName, agreedToTerms }) => {
    set({ submitting: true });
    try {
      const formData = new FormData();
      formData.append('image', blob, `fotobooth-strip-${Date.now()}.png`);
      formData.append('agreedToTerms', String(Boolean(agreedToTerms)));
      if (title?.trim()) formData.append('title', title.trim());
      if (caption?.trim()) formData.append('caption', caption.trim());
      if (authorName?.trim()) formData.append('authorName', authorName.trim());

      const res = await axiosInstance.post('/hero-slides', formData);
      const created = res.data?.data;
      if (created?._id) {
        set({ adminSlides: [created, ...get().adminSlides] });
      }
      set({ submitting: false });
      return created;
    } catch (err) {
      set({ submitting: false });
      const msg = err.response?.data?.message || err.message || 'Could not save photostrip';
      throw new Error(msg);
    }
  },

  toggleShowOnHero: async (id, showOnHero) => {
    const prev = get().adminSlides;
    set({
      adminSlides: prev.map((item) =>
        item._id === id ? { ...item, showOnHero: Boolean(showOnHero) } : item
      ),
    });

    try {
      const res = await axiosInstance.patch(`/hero-slides/${id}/hero`, {
        showOnHero: Boolean(showOnHero),
      });
      const updated = res.data?.data;
      if (updated?._id) {
        set({
          adminSlides: get().adminSlides.map((item) =>
            item._id === id ? updated : item
          ),
        });
      }
      return updated;
    } catch (err) {
      set({ adminSlides: prev });
      throw new Error(err.response?.data?.message || 'Could not update Hero visibility');
    }
  },

  deleteHeroSlide: async (id) => {
    const prev = get().adminSlides;
    const nextNotifications = get().notifications.filter((n) => n._id !== id);
    set({
      adminSlides: prev.filter((item) => item._id !== id),
      publicSlides: get().publicSlides.filter((item) => item._id !== id),
      notifications: nextNotifications,
      unreadNotificationCount: nextNotifications.filter((n) => n.status === 'unread').length,
    });

    try {
      await axiosInstance.delete(`/hero-slides/${id}`);
    } catch (err) {
      set({ adminSlides: prev });
      throw new Error(err.response?.data?.message || 'Could not delete photostrip');
    }
  },

  fetchHeroSlideNotifications: async (limit = 10) => {
    set({ notificationsLoading: true });
    try {
      const res = await axiosInstance.get(`/hero-slides/notifications?limit=${limit}`);
      const list = Array.isArray(res.data?.data) ? res.data.data : [];
      const unreadCount = Number(res.data?.unreadCount) || 0;
      set({
        notifications: list,
        unreadNotificationCount: unreadCount,
        notificationsLoading: false,
      });
      return { items: list, unreadCount };
    } catch {
      set({ notificationsLoading: false });
      return { items: get().notifications, unreadCount: get().unreadNotificationCount };
    }
  },

  updateHeroSlideNotificationStatus: async (id, { status }) => {
    const prevNotifs = get().notifications;
    const nextNotifs = prevNotifs.map((n) => (n._id === id ? { ...n, status } : n));
    set({
      notifications: nextNotifs,
      unreadNotificationCount: nextNotifs.filter((n) => n.status === 'unread').length,
    });
    try {
      await axiosInstance.patch(`/hero-slides/${id}/status`, { status });
    } catch (err) {
      set({
        notifications: prevNotifs,
        unreadNotificationCount: prevNotifs.filter((n) => n.status === 'unread').length,
      });
      console.warn('PATCH /hero-slides status error:', err?.message);
    }
  },

  markHeroSlideNotificationAsRead: async (id) => {
    await get().updateHeroSlideNotificationStatus(id, { status: 'read' });
  },

  markAllHeroSlideNotificationsAsRead: async () => {
    const nextNotifs = get().notifications.map((n) => ({ ...n, status: 'read' }));
    set({
      notifications: nextNotifs,
      unreadNotificationCount: 0,
    });
    try {
      await axiosInstance.patch('/hero-slides/notifications/read-all');
    } catch (err) {
      console.warn('PATCH /hero-slides/notifications/read-all error:', err?.message);
    }
  },

  dismissHeroSlideNotification: async (id) => {
    const nextNotifs = get().notifications.filter((n) => n._id !== id);
    set({
      notifications: nextNotifs,
      unreadNotificationCount: nextNotifs.filter((n) => n.status === 'unread').length,
    });
    try {
      await axiosInstance.delete(`/hero-slides/notifications/${id}`);
    } catch (err) {
      console.warn('DELETE /hero-slides/notifications error:', err?.message);
    }
  },

  receiveRealtimeHeroSlideNotification: ({ slide, unreadCount } = {}) => {
    if (!slide?._id) return;
    const existingNotifs = get().notifications.filter((n) => n._id !== slide._id);
    const nextNotifs = [slide, ...existingNotifs].slice(0, 25);
    const existingAdmin = get().adminSlides.filter((s) => s._id !== slide._id);
    set({
      notifications: nextNotifs,
      adminSlides: [slide, ...existingAdmin],
      unreadNotificationCount:
        typeof unreadCount === 'number'
          ? unreadCount
          : nextNotifs.filter((n) => n.status === 'unread').length,
    });
  },
}));
