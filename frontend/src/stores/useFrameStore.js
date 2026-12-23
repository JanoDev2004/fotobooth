import { create } from 'zustand';
import toast from 'react-hot-toast';

// Backend API reconnection note:
// Re-import `axios` from '../lib/axios' to restore /frames endpoints.

const FRAME_LIBRARY_KEY = 'custom_frame_library';
const SEEDED_FRAMES_KEY = 'fotobooth_seeded_frames_v7';

export const DEFAULT_CUSTOM_FRAMES = [
  {
    _id: 'safety-pin-strip-5',
    name: 'Vintage Pin Strip (5-Shot)',
    layoutType: 'strip-5',
    shots: 5,
    size: '6×2 in strip',
    category: 'Custom Frames',
    badge: '5 SHOTS',
    frameBg: '#231711',
    textColor: '#e6d5c3',
    isStriped: false,
    isTwinStrip: false,
    showDate: false,
    bgTab: 'upload',
    customBgImage: '/frames/safety-pin-strip-5.svg',
    customBgName: 'safety-pin-strip-5.svg',
    customOverlayImage: '/frames/safety-pin-strip-5-overlay.svg',
    bgFitMode: 'stretch',
    bgScale: 1,
    bgPosX: 0,
    bgPosY: 0,
    bgRotation: 0,
    bgOpacity: 100,
    customFrameWidth: 180,
    customFrameHeight: 620,
    slotOpacity: 100,
    showPhotoSlots: true,
    slotFitMode: 'fill',
    cornerRadius: 0,
    slotPadding: 2,
    slotGap: 2,
    slotTopOffset: 2,
    slotBottomOffset: 2,
    photoRadius: 0,
    headerText: '',
    footerText: '',
    selectedStickers: [],
    isPublished: true,
    isCustomFrame: true,
    createdAt: '2025-02-03T00:00:00.000Z',
    updatedAt: '2025-02-03T00:00:00.000Z',
  },
  {
    _id: 'film-strip-35mm-4',
    name: '35mm Analog Film',
    layoutType: 'strip-4',
    shots: 4,
    size: '6×2 in strip',
    category: 'Custom Frames',
    badge: '35MM FILM',
    frameBg: 'transparent',
    textColor: '#e09f3e',
    isStriped: false,
    isTwinStrip: false,
    showDate: false,
    bgTab: 'upload',
    customBgImage: '/frames/film-strip-35mm.svg',
    customBgName: 'film-strip-35mm.svg',
    bgFitMode: 'stretch',
    bgScale: 1,
    bgPosX: 0,
    bgPosY: 0,
    bgRotation: 0,
    bgOpacity: 100,
    customFrameWidth: 180,
    customFrameHeight: 540,
    slotOpacity: 100,
    showPhotoSlots: true,
    slotFitMode: 'fill',
    cornerRadius: 0,
    slotPadding: 27,
    slotGap: 14,
    slotTopOffset: 17,
    slotBottomOffset: 17,
    photoRadius: 2,
    headerText: '',
    footerText: '',
    selectedStickers: [],
    isPublished: true,
    isCustomFrame: true,
    createdAt: '2025-02-02T00:00:00.000Z',
    updatedAt: '2025-02-02T00:00:00.000Z',
  },
  {
    _id: 'music-player-4',
    name: 'Here With Me Player',
    layoutType: 'strip-4',
    shots: 4,
    size: '6×2 in strip',
    category: 'Custom Frames',
    badge: 'MUSIC PLAYER',
    frameBg: '#2a1d1b',
    textColor: '#ffffff',
    isStriped: false,
    isTwinStrip: false,
    showDate: false,
    bgTab: 'upload',
    customBgImage: '/frames/music-player-4.svg',
    customBgName: 'music-player-4.svg',
    bgFitMode: 'stretch',
    bgScale: 1,
    bgPosX: 0,
    bgPosY: 0,
    bgRotation: 0,
    bgOpacity: 100,
    customFrameWidth: 180,
    customFrameHeight: 560,
    slotOpacity: 100,
    showPhotoSlots: true,
    slotFitMode: 'fill',
    cornerRadius: 0,
    slotPadding: 13,
    slotGap: 6,
    slotTopOffset: 13,
    slotBottomOffset: 85,
    photoRadius: 8,
    headerText: '',
    footerText: '',
    selectedStickers: [],
    isPublished: true,
    isCustomFrame: true,
    createdAt: '2025-02-01T00:00:00.000Z',
    updatedAt: '2025-02-01T00:00:00.000Z',
  },
  {
    _id: 'every-moment-matters-3',
    name: 'Every Moment Matters',
    layoutType: 'strip-3',
    shots: 3,
    size: '6×2 in strip',
    category: 'Custom Frames',
    badge: 'EVERY MOMENT',
    frameBg: '#5d90d6',
    textColor: '#1248a8',
    isStriped: false,
    isTwinStrip: false,
    showDate: false,
    bgTab: 'upload',
    customBgImage: '/frames/every-moment-3.svg',
    customBgName: 'every-moment-3.svg',
    bgFitMode: 'stretch',
    bgScale: 1,
    bgPosX: 0,
    bgPosY: 0,
    bgRotation: 0,
    bgOpacity: 100,
    customFrameWidth: 180,
    customFrameHeight: 540,
    slotOpacity: 100,
    showPhotoSlots: true,
    slotFitMode: 'fill',
    cornerRadius: 0,
    slotPadding: 15,
    slotGap: 14,
    slotTopOffset: 132,
    slotBottomOffset: 26,
    photoRadius: 20,
    headerText: '',
    footerText: '',
    selectedStickers: [],
    isPublished: true,
    isCustomFrame: true,
    createdAt: '2025-01-31T00:00:00.000Z',
    updatedAt: '2025-01-31T00:00:00.000Z',
  },
  {
    _id: 'xxl-memories-4',
    name: 'Double XL Lyrics',
    layoutType: 'strip-4',
    shots: 4,
    size: '6×2 in strip',
    category: 'Custom Frames',
    badge: 'DOUBLE XL',
    frameBg: '#f5f7fb',
    textColor: '#2c3f87',
    isStriped: false,
    isTwinStrip: false,
    showDate: false,
    bgTab: 'upload',
    customBgImage: '/frames/xxl-lyrics-bg.svg',
    customBgName: 'xxl-lyrics-bg.svg',
    customOverlayImage: '/frames/xxl-lyrics-overlay.svg',
    bgFitMode: 'stretch',
    bgScale: 1,
    bgPosX: 0,
    bgPosY: 0,
    bgRotation: 0,
    bgOpacity: 100,
    customFrameWidth: 180,
    customFrameHeight: 560,
    slotOpacity: 100,
    showPhotoSlots: true,
    slotFitMode: 'fill',
    cornerRadius: 0,
    slotPadding: 10,
    slotGap: 6,
    slotTopOffset: 14,
    slotBottomOffset: 72,
    photoRadius: 0,
    headerText: '',
    footerText: '',
    selectedStickers: [],
    isPublished: true,
    isCustomFrame: true,
    createdAt: '2025-01-30T00:00:00.000Z',
    updatedAt: '2025-01-30T00:00:00.000Z',
  },
  {
    _id: 'cinema-ticket-4',
    name: 'Cinema Ticket',
    layoutType: 'strip-4',
    shots: 4,
    size: '6×2 in strip',
    category: 'Custom Frames',
    badge: 'VINTAGE TICKET',
    frameBg: 'transparent',
    textColor: '#3d2419',
    isStriped: false,
    isTwinStrip: false,
    showDate: false,
    bgTab: 'upload',
    customBgImage: '/frames/cinema-ticket-single.svg',
    customBgName: 'cinema-ticket-single.svg',
    bgFitMode: 'stretch',
    bgScale: 1,
    bgPosX: 0,
    bgPosY: 0,
    bgRotation: 0,
    bgOpacity: 100,
    customFrameWidth: 180,
    customFrameHeight: 540,
    slotOpacity: 100,
    showPhotoSlots: true,
    slotFitMode: 'fill',
    cornerRadius: 0,
    slotPadding: 12,
    slotGap: 5,
    slotTopOffset: 50,
    slotBottomOffset: 83,
    photoRadius: 8,
    headerText: '',
    footerText: '',
    selectedStickers: [],
    isPublished: true,
    isCustomFrame: true,
    createdAt: '2025-01-29T00:00:00.000Z',
    updatedAt: '2025-01-29T00:00:00.000Z',
  },
];

function readStoredFrames() {
  try {
    const raw = localStorage.getItem(FRAME_LIBRARY_KEY);
    const alreadySeeded = localStorage.getItem(SEEDED_FRAMES_KEY) === 'true';
    const parsed = raw ? JSON.parse(raw) : [];
    const list = Array.isArray(parsed) ? parsed : [];

    if (!alreadySeeded) {
      // Remove legacy double-ticket preset if present from v1 seed and insert the single ticket preset
      const cleaned = list.filter((f) => f._id !== 'cinema-twin-ticket-4');
      const existingIds = new Set(cleaned.map((f) => f._id));
      const missingDefaults = DEFAULT_CUSTOM_FRAMES.filter((d) => !existingIds.has(d._id));
      const merged = [...cleaned, ...missingDefaults];
      try {
        localStorage.setItem(FRAME_LIBRARY_KEY, JSON.stringify(merged));
        localStorage.setItem(SEEDED_FRAMES_KEY, 'true');
      } catch {}
      return merged;
    }

    return list;
  } catch {
    return DEFAULT_CUSTOM_FRAMES;
  }
}

function writeStoredFrames(frames) {
  try {
    localStorage.setItem(FRAME_LIBRARY_KEY, JSON.stringify(frames));
    return true;
  } catch (err) {
    console.warn('Could not persist frames to localStorage:', err);
    return false;
  }
}

function normalizeFrameDimensions(frameData) {
  const payload = { ...frameData };
  if (payload.layoutType === 'twin-strip-4') {
    payload.shots = 4;
    payload.size = payload.size || '6×4 in double strip';
    payload.isTwinStrip = true;
  } else if (payload.layoutType === 'grid-4') {
    payload.shots = 4;
    payload.size = payload.size || '6x4 in';
  } else if (payload.layoutType === 'strip-5') {
    payload.shots = 5;
    payload.size = payload.size || '6x2 in';
  } else if (payload.layoutType === 'strip-3') {
    payload.shots = 3;
    payload.size = payload.size || '6x2 in';
  } else if (payload.layoutType === 'strip-2') {
    payload.shots = 2;
    payload.size = payload.size || '6x2 in';
  } else {
    payload.layoutType = payload.layoutType || 'strip-4';
    payload.shots = 4;
    payload.size = payload.size || '6x2 in';
  }
  return payload;
}

export const useFrameStore = create((set, get) => ({
  frames: readStoredFrames(),
  publishedFrames: readStoredFrames().filter((f) => f.isPublished),
  currentEditingFrame: null,
  loading: false,
  saving: false,

  // Fetch all frames for admin library (from localStorage)
  fetchFrames: async () => {
    set({ loading: true });
    try {
      const stored = readStoredFrames().sort(
        (a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0)
      );
      set({
        frames: stored,
        publishedFrames: stored.filter((f) => f.isPublished),
      });
      return stored;
    } finally {
      set({ loading: false });
    }
  },

  // Fetch published frames for customer layout selection & photostrip editor
  fetchPublishedFrames: async (params = {}) => {
    set({ loading: true });
    try {
      let published = readStoredFrames()
        .filter((f) => f.isPublished)
        .sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));

      if (params.layoutType) {
        published = published.filter((f) => f.layoutType === params.layoutType);
      }
      if (params.shots) {
        published = published.filter((f) => Number(f.shots) === Number(params.shots));
      }

      set({ publishedFrames: published });
      return published;
    } finally {
      set({ loading: false });
    }
  },

  // Save frame design (Create or Update locally)
  saveFrame: async (frameData) => {
    set({ saving: true });
    try {
      const normalized = normalizeFrameDimensions(frameData);
      const now = new Date().toISOString();
      const existingFrames = readStoredFrames();
      const isUpdate = Boolean(normalized._id && normalized._id !== 'new');

      const saved = {
        ...normalized,
        _id: isUpdate ? normalized._id : `frame-${Date.now()}`,
        createdAt: normalized.createdAt || now,
        updatedAt: now,
      };

      const updated = isUpdate && existingFrames.some((f) => f._id === saved._id)
        ? existingFrames.map((f) => (f._id === saved._id ? saved : f))
        : [saved, ...existingFrames.filter((f) => f._id !== saved._id)];

      writeStoredFrames(updated);
      try {
        localStorage.removeItem('custom_frame_design');
      } catch {}

      const updatedPublished = updated.filter((f) => f.isPublished);
      set({
        frames: updated,
        publishedFrames: updatedPublished,
        currentEditingFrame: null, // Clear so new frame creations start completely fresh
      });

      return saved;
    } finally {
      set({ saving: false });
    }
  },

  // Toggle publish status locally
  togglePublish: async (id, isPublished) => {
    const existingFrames = readStoredFrames();
    const target = existingFrames.find((f) => f._id === id);
    const nextPublished =
      isPublished !== undefined ? Boolean(isPublished) : !target?.isPublished;

    const updated = existingFrames.map((f) =>
      f._id === id
        ? { ...f, isPublished: nextPublished, updatedAt: new Date().toISOString() }
        : f
    );

    writeStoredFrames(updated);
    const updatedItem = updated.find((f) => f._id === id);

    set({
      frames: updated,
      publishedFrames: updated.filter((f) => f.isPublished),
    });

    toast.success(
      `Frame ${nextPublished ? 'published' : 'unpublished'}`
    );
    return updatedItem;
  },

  // Delete frame design locally
  deleteFrame: async (id) => {
    const existingFrames = readStoredFrames();
    const updated = existingFrames.filter((f) => f._id !== id);
    writeStoredFrames(updated);

    set({
      frames: updated,
      publishedFrames: updated.filter((f) => f.isPublished),
    });

    toast.success('Frame deleted from library');
    return true;
  },

  setCurrentEditingFrame: (frame) => set({ currentEditingFrame: frame }),
}));
