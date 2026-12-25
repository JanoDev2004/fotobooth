import { create } from 'zustand';
import axiosInstance from '../lib/axios';

const ANNOUNCEMENTS_STORAGE_KEY = 'fotobooth_announcements_v1';

const SEED_ANNOUNCEMENTS = [
  {
    _id: 'ann-seed-1',
    title: '9:16 Story Stage & Multi-Strip Collage Editor',
    content:
      'You can now combine multiple photostrips on a 9:16 Instagram Story stage, upload your own saved strips or custom backgrounds, and stamp cat stickers anywhere across the canvas!',
    tag: 'New Drop',
    imageUrl: '/unplash image/photo-1519741497674-611481863552.avif',
    isPublished: true,
    pinned: true,
    featured: true,
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    _id: 'ann-seed-2',
    title: 'New Custom Photostrip Templates Available',
    content:
      'Try our Cinema Ticket Twin Strip, Double XL Lyrics, Every Moment 1.0, Music Player, and 35mm Analog Film frames inside Choose Layout.',
    tag: 'Update',
    imageUrl: '/unplash image/photo-1524504388940-b1c1722653e1.avif',
    isPublished: true,
    pinned: false,
    featured: true,
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
  },
];

function loadAnnouncements() {
  try {
    const raw = localStorage.getItem(ANNOUNCEMENTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
    localStorage.setItem(ANNOUNCEMENTS_STORAGE_KEY, JSON.stringify(SEED_ANNOUNCEMENTS));
    return SEED_ANNOUNCEMENTS;
  } catch {
    return SEED_ANNOUNCEMENTS;
  }
}

function saveAnnouncements(items) {
  try {
    localStorage.setItem(ANNOUNCEMENTS_STORAGE_KEY, JSON.stringify(items));
  } catch {}
}

function sortAnnouncements(list) {
  return [...list].sort((a, b) => {
    if (Boolean(b.pinned) !== Boolean(a.pinned)) return b.pinned ? 1 : -1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

async function appendImageToFormData(formData, imageFile, imageUrl) {
  if (imageFile) {
    formData.append('image', imageFile);
    return;
  }
  if (
    typeof imageUrl === 'string' &&
    (imageUrl.startsWith('data:image/') || imageUrl.startsWith('blob:'))
  ) {
    const res = await fetch(imageUrl);
    const blob = await res.blob();
    const ext = blob.type?.split('/')[1] || 'png';
    formData.append('image', blob, `announcement.${ext}`);
    return;
  }
  if (imageUrl) {
    formData.append('imageUrl', imageUrl);
  }
}

export const useAnnouncementsStore = create((set, get) => {
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', (e) => {
      if (e.key === ANNOUNCEMENTS_STORAGE_KEY) {
        set({ announcements: sortAnnouncements(loadAnnouncements()) });
      }
    });
  }

  return {
    announcements: sortAnnouncements(loadAnnouncements()),
    loading: false,

    fetchAnnouncements: async ({ admin = false } = {}) => {
      set({ loading: true });
      try {
        const res = await axiosInstance.get(admin ? '/announcements/admin/all' : '/announcements');
        const list = Array.isArray(res.data?.data) ? sortAnnouncements(res.data.data) : [];
        saveAnnouncements(list);
        set({ announcements: list, loading: false });
        return list;
      } catch (err) {
        if (admin && (err.response?.status === 401 || err.response?.status === 403)) {
          try {
            const pubRes = await axiosInstance.get('/announcements');
            const list = Array.isArray(pubRes.data?.data) ? sortAnnouncements(pubRes.data.data) : [];
            saveAnnouncements(list);
            set({ announcements: list, loading: false });
            return list;
          } catch {}
        }
        const local = sortAnnouncements(loadAnnouncements());
        set({ announcements: local, loading: false });
        return local;
      }
    },

    createAnnouncement: async ({
      title,
      content,
      tag = 'Update',
      imageUrl = '',
      imageFile = null,
      isPublished = true,
      pinned = false,
      featured = false,
    }) => {
      try {
        const formData = new FormData();
        formData.append('title', title.trim());
        formData.append('content', content.trim());
        formData.append('tag', tag);
        formData.append('isPublished', String(Boolean(isPublished)));
        formData.append('pinned', String(Boolean(pinned)));
        formData.append('featured', String(Boolean(featured)));
        await appendImageToFormData(formData, imageFile, imageUrl);

        const res = await axiosInstance.post('/announcements', formData);
        const created = res.data?.data;
        if (created?._id) {
          const next = sortAnnouncements([created, ...get().announcements]);
          saveAnnouncements(next);
          set({ announcements: next });
          return created;
        }
      } catch (err) {
        if (err.response) {
          throw new Error(err.response?.data?.message || 'Could not save announcement');
        }
        console.warn('POST /announcements fallback to localStorage:', err?.message);
      }

      // Offline fallback
      const localItem = {
        _id: `ann-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: title.trim(),
        content: content.trim(),
        tag,
        imageUrl: imageUrl || '',
        isPublished: Boolean(isPublished),
        pinned: Boolean(pinned),
        featured: Boolean(featured),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      const next = sortAnnouncements([localItem, ...get().announcements]);
      saveAnnouncements(next);
      set({ announcements: next });
      return localItem;
    },

    updateAnnouncement: async (id, patch) => {
      try {
        const formData = new FormData();
        if (patch.title !== undefined) formData.append('title', patch.title.trim());
        if (patch.content !== undefined) formData.append('content', patch.content.trim());
        if (patch.tag !== undefined) formData.append('tag', patch.tag);
        if (patch.isPublished !== undefined) formData.append('isPublished', String(Boolean(patch.isPublished)));
        if (patch.pinned !== undefined) formData.append('pinned', String(Boolean(patch.pinned)));
        if (patch.featured !== undefined) formData.append('featured', String(Boolean(patch.featured)));
        if (
          patch.imageFile ||
          (typeof patch.imageUrl === 'string' &&
            (patch.imageUrl.startsWith('data:image/') || patch.imageUrl.startsWith('blob:')))
        ) {
          await appendImageToFormData(formData, patch.imageFile, patch.imageUrl);
        } else if (patch.imageUrl === '') {
          formData.append('removeImage', 'true');
        }

        const res = await axiosInstance.put(`/announcements/${id}`, formData);
        const updated = res.data?.data;
        if (updated?._id) {
          const next = sortAnnouncements(
            get().announcements.map((item) => (item._id === id ? updated : item))
          );
          saveAnnouncements(next);
          set({ announcements: next });
          return updated;
        }
      } catch (err) {
        if (err.response) {
          throw new Error(err.response?.data?.message || 'Could not update announcement');
        }
        console.warn('PUT /announcements fallback to localStorage:', err?.message);
      }

      const next = sortAnnouncements(
        get().announcements.map((item) =>
          item._id === id
            ? {
                ...item,
                ...patch,
                imageFile: undefined,
                title: patch.title !== undefined ? patch.title.trim() : item.title,
                content: patch.content !== undefined ? patch.content.trim() : item.content,
                updatedAt: new Date().toISOString(),
              }
            : item
        )
      );
      saveAnnouncements(next);
      set({ announcements: next });
    },

    deleteAnnouncement: async (id) => {
      try {
        await axiosInstance.delete(`/announcements/${id}`);
      } catch (err) {
        if (err.response?.status === 401 || err.response?.status === 403) {
          throw new Error(err.response?.data?.message || 'Admin login required to delete announcements');
        }
        console.warn('DELETE /announcements fallback to localStorage:', err?.message);
      }
      const next = get().announcements.filter((item) => item._id !== id);
      saveAnnouncements(next);
      set({ announcements: next });
    },
  };
});
