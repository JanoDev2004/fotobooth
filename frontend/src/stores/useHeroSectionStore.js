import { create } from 'zustand';
import { toast } from 'react-hot-toast';

// Backend API reconnection note:
// Re-import `axios` from '../lib/axios' to restore /hero-section endpoints.

const HERO_DESIGNS_STORAGE_KEY = 'fotobooth_hero_designs';

export const FALLBACK_HERO = {
  _id: 'default',
  name: 'Default Hero Design',
  isActive: true,
  estText: 'EST',
  estYear: '2026',
  logoUrl: '/logos/logo.png',
  description: 'Moments captured and shared by our community.\nCreate your own photostrip and save it to be featured here.',
  ctaText: 'START',
  strips: [
    {
      id: 'strip-1',
      name: 'Carbon Noir Strip',
      position: 'left-back',
      rotation: -12,
      frameBg: '#18181b',
      frameBorder: '#18181b',
      textColor: '#ffffff',
      layout: 'vertical',
      photos: [
        '/unplash image/photo-1534528741775-53994a69daeb.avif',
        '/unplash image/photo-1539571696357-5a69c17a67c6.avif',
        '/unplash image/photo-1517841905240-472988babdf9.avif',
      ],
      bottomText: '● RAW',
      secondaryText: 'foto booth',
      badgeText: '',
      badgeColor: '',
      isGrayscale: true,
    },
    {
      id: 'strip-2',
      name: 'Classic White & Orange',
      position: 'left-front',
      rotation: -4,
      frameBg: '#ffffff',
      frameBorder: '#ffffff',
      textColor: '#18181b',
      layout: 'vertical',
      photos: [
        '/unplash image/photo-1524504388940-b1c1722653e1.avif',
        'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
        'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=400&q=80',
        '/unplash image/photo-1534528741775-53994a69daeb.avif',
      ],
      bottomText: 'foto booth',
      secondaryText: '',
      badgeText: 'FIRE',
      badgeColor: 'bg-zinc-950 text-white border-blue-500/40',
      isGrayscale: false,
    },
    {
      id: 'strip-3',
      name: 'Studio Circular Cutout',
      position: 'right-front',
      rotation: 8,
      frameBg: '#09090b',
      frameBorder: '#09090b',
      textColor: '#38bdf8',
      layout: 'round',
      photos: [
        '/unplash image/photo-1517841905240-472988babdf9.avif',
        '/unplash image/photo-1539571696357-5a69c17a67c6.avif',
      ],
      bottomText: '✦ 真夏の思い出 ✦',
      secondaryText: '',
      badgeText: '',
      badgeColor: 'bg-blue-500 text-white',
      isGrayscale: false,
    },
    {
      id: 'strip-4',
      name: 'Minimal White Strip',
      position: 'right-back',
      rotation: 15,
      frameBg: '#ffffff',
      frameBorder: '#ffffff',
      textColor: '#18181b',
      layout: 'vertical',
      photos: [
        '/unplash image/photo-1534528741775-53994a69daeb.avif',
        'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=400&q=80',
        'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
      ],
      bottomText: 'foto booth',
      secondaryText: '',
      badgeText: '',
      badgeColor: 'text-blue-500',
      isGrayscale: false,
    },
  ],
};

function readStoredHeroDesigns() {
  try {
    const raw = localStorage.getItem(HERO_DESIGNS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((d) =>
          d._id === 'default' && d.estYear === '2025' ? { ...d, estYear: '2026' } : d
        );
      }
    }
  } catch {
    // Ignore parse errors
  }
  return [JSON.parse(JSON.stringify(FALLBACK_HERO))];
}

function writeStoredHeroDesigns(designs) {
  try {
    localStorage.setItem(HERO_DESIGNS_STORAGE_KEY, JSON.stringify(designs));
    return true;
  } catch (err) {
    console.warn('Could not persist hero designs to localStorage:', err);
    return false;
  }
}

function readFileAsOptimizedDataUrl(file, maxDimension = 1200) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read photo file'));
    reader.onload = () => {
      const rawDataUrl = reader.result;
      if (typeof rawDataUrl !== 'string') {
        reject(new Error('Invalid file data'));
        return;
      }

      // Keep SVGs or already-small images untouched
      if (file.type === 'image/svg+xml' || file.size <= 350 * 1024) {
        resolve(rawDataUrl);
        return;
      }

      const img = new Image();
      img.onload = () => {
        try {
          const { width, height } = img;
          const scale = Math.min(1, maxDimension / Math.max(width, height));
          const targetW = Math.max(1, Math.round(width * scale));
          const targetH = Math.max(1, Math.round(height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(rawDataUrl);
            return;
          }
          ctx.drawImage(img, 0, 0, targetW, targetH);
          resolve(canvas.toDataURL('image/jpeg', 0.85));
        } catch {
          resolve(rawDataUrl);
        }
      };
      img.onerror = () => resolve(rawDataUrl);
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

const initialDesigns = readStoredHeroDesigns();
const initialActive = initialDesigns.find((d) => d.isActive) || initialDesigns[0] || FALLBACK_HERO;

export const useHeroSectionStore = create((set, get) => ({
  activeHero: initialActive,
  designs: initialDesigns,
  currentEditing: JSON.parse(JSON.stringify(initialActive)),
  selectedStripId: initialActive?.strips?.[0]?.id || 'strip-1',
  loading: false,
  saving: false,
  uploading: false,
  isDirty: false,

  fetchActiveHero: async () => {
    const list = readStoredHeroDesigns();
    const active = list.find((d) => d.isActive) || list[0] || FALLBACK_HERO;
    set({ activeHero: active });
    return active;
  },

  fetchDesigns: async () => {
    set({ loading: true });
    try {
      const list = readStoredHeroDesigns();
      const active = list.find((d) => d.isActive) || list[0] || FALLBACK_HERO;
      set({
        designs: list,
        activeHero: active,
        currentEditing: JSON.parse(JSON.stringify(active)),
        selectedStripId: active?.strips?.[0]?.id || 'strip-1',
        isDirty: false,
      });
      return list;
    } finally {
      set({ loading: false });
    }
  },

  setCurrentEditing: (design) => {
    set({
      currentEditing: JSON.parse(JSON.stringify(design)),
      selectedStripId: design.strips?.[0]?.id || 'strip-1',
      isDirty: false,
    });
  },

  setSelectedStripId: (id) => {
    set({ selectedStripId: id });
  },

  updateCurrentEditingField: (field, value) => {
    set((state) => ({
      currentEditing: {
        ...state.currentEditing,
        [field]: value,
      },
      isDirty: true,
    }));
  },

  updateStrip: (stripId, updates) => {
    set((state) => {
      const updatedStrips = state.currentEditing.strips.map((s) =>
        s.id === stripId ? { ...s, ...updates } : s
      );
      return {
        currentEditing: {
          ...state.currentEditing,
          strips: updatedStrips,
        },
        isDirty: true,
      };
    });
  },

  updateStripPhoto: (stripId, photoIndex, photoUrl) => {
    set((state) => {
      const updatedStrips = state.currentEditing.strips.map((s) => {
        if (s.id !== stripId) return s;
        const newPhotos = [...s.photos];
        newPhotos[photoIndex] = photoUrl;
        return { ...s, photos: newPhotos };
      });
      return {
        currentEditing: {
          ...state.currentEditing,
          strips: updatedStrips,
        },
        isDirty: true,
      };
    });
  },

  addPhotoToStrip: (stripId, photoUrl) => {
    set((state) => {
      const updatedStrips = state.currentEditing.strips.map((s) => {
        if (s.id !== stripId) return s;
        return { ...s, photos: [...s.photos, photoUrl] };
      });
      return {
        currentEditing: {
          ...state.currentEditing,
          strips: updatedStrips,
        },
        isDirty: true,
      };
    });
  },

  removePhotoFromStrip: (stripId, photoIndex) => {
    set((state) => {
      const updatedStrips = state.currentEditing.strips.map((s) => {
        if (s.id !== stripId) return s;
        const newPhotos = s.photos.filter((_, idx) => idx !== photoIndex);
        return { ...s, photos: newPhotos };
      });
      return {
        currentEditing: {
          ...state.currentEditing,
          strips: updatedStrips,
        },
        isDirty: true,
      };
    });
  },

  addStrip: () => {
    const { currentEditing } = get();
    const newIndex = currentEditing.strips.length + 1;
    const positions = ['left-back', 'left-front', 'right-front', 'right-back'];
    const position = positions[newIndex % positions.length] || 'left-front';
    const newStrip = {
      id: `strip-${Date.now()}`,
      name: `Strip ${newIndex}`,
      position,
      rotation: Math.floor(Math.random() * 20) - 10,
      frameBg: '#ffffff',
      frameBorder: '#ffffff',
      textColor: '#18181b',
      layout: 'vertical',
      photos: [
        '/unplash image/photo-1534528741775-53994a69daeb.avif',
        '/unplash image/photo-1517841905240-472988babdf9.avif',
        '/unplash image/photo-1524504388940-b1c1722653e1.avif',
      ],
      bottomText: 'foto booth',
      secondaryText: '',
      badgeText: '',
      badgeColor: '',
      isGrayscale: false,
    };

    set((state) => ({
      currentEditing: {
        ...state.currentEditing,
        strips: [...state.currentEditing.strips, newStrip],
      },
      selectedStripId: newStrip.id,
      isDirty: true,
    }));
    toast.success('Added new photostrip!');
  },

  deleteStrip: (stripId) => {
    const { currentEditing } = get();
    if (currentEditing.strips.length <= 1) {
      toast.error('At least one photostrip is required.');
      return;
    }

    const remaining = currentEditing.strips.filter((s) => s.id !== stripId);
    set((state) => ({
      currentEditing: {
        ...state.currentEditing,
        strips: remaining,
      },
      selectedStripId: remaining[0]?.id || '',
      isDirty: true,
    }));
    toast.success('Photostrip removed.');
  },

  uploadPhoto: async (file) => {
    if (!file) return null;
    set({ uploading: true });
    try {
      const dataUrl = await readFileAsOptimizedDataUrl(file);
      toast.success('Photo uploaded successfully!');
      return dataUrl;
    } catch (err) {
      console.error('Local photo load error:', err);
      toast.error(err.message || 'Error processing photo');
      return null;
    } finally {
      set({ uploading: false });
    }
  },

  saveCurrentDesign: async () => {
    const { currentEditing, designs } = get();
    set({ saving: true });

    try {
      if (!currentEditing.name || !currentEditing.name.trim()) {
        toast.error('Hero design name is required');
        return null;
      }

      const isNew = !currentEditing._id || currentEditing._id === 'default';
      const now = new Date().toISOString();
      const shouldActivate =
        currentEditing._id === 'default'
          ? currentEditing.isActive !== undefined
            ? Boolean(currentEditing.isActive)
            : true
          : Boolean(currentEditing.isActive);

      const saved = {
        ...JSON.parse(JSON.stringify(currentEditing)),
        _id: isNew ? `hero-${Date.now()}` : currentEditing._id,
        name: currentEditing.name.trim(),
        isActive: shouldActivate,
        createdAt: currentEditing.createdAt || now,
        updatedAt: now,
      };

      const baseDesigns = isNew
        ? [saved, ...designs.filter((d) => d._id !== 'default')]
        : designs.map((d) => (d._id === saved._id ? saved : d));

      const updatedDesigns = saved.isActive
        ? baseDesigns.map((d) => ({ ...d, isActive: d._id === saved._id }))
        : baseDesigns;

      const persisted = writeStoredHeroDesigns(updatedDesigns);
      if (!persisted) {
        toast.error('Storage quota exceeded when saving design locally');
        return null;
      }

      const nextActive =
        updatedDesigns.find((d) => d.isActive) || get().activeHero;

      set({
        currentEditing: JSON.parse(JSON.stringify(saved)),
        designs: updatedDesigns,
        activeHero: nextActive,
        isDirty: false,
      });

      toast.success('Hero design saved successfully!');
      return saved;
    } finally {
      set({ saving: false });
    }
  },

  activateDesign: async (id) => {
    const designs = get().designs;
    const target = designs.find((d) => d._id === id);
    if (!target) {
      toast.error('Hero design not found');
      return null;
    }

    const updatedDesigns = designs.map((d) => ({
      ...d,
      isActive: d._id === id,
    }));
    const active = updatedDesigns.find((d) => d._id === id);

    writeStoredHeroDesigns(updatedDesigns);

    set((state) => ({
      activeHero: active,
      currentEditing:
        state.currentEditing._id === id
          ? { ...state.currentEditing, isActive: true }
          : { ...state.currentEditing, isActive: false },
      designs: updatedDesigns,
    }));
    toast.success(`"${active.name}" is now live on the public site!`);
    return active;
  },

  deleteDesign: async (id) => {
    if (id === 'default') {
      toast.error('Cannot delete the default template');
      return;
    }

    const existing = get().designs;
    const deleted = existing.find((d) => d._id === id);
    let updated = existing.filter((d) => d._id !== id);

    if (updated.length === 0) {
      updated = [JSON.parse(JSON.stringify(FALLBACK_HERO))];
    } else if (deleted?.isActive && !updated.some((d) => d.isActive)) {
      updated = updated.map((d, idx) => ({ ...d, isActive: idx === 0 }));
    }

    writeStoredHeroDesigns(updated);
    const nextActive = updated.find((d) => d.isActive) || updated[0];

    set({
      designs: updated,
      activeHero: nextActive,
      currentEditing: JSON.parse(JSON.stringify(nextActive)),
      selectedStripId: nextActive?.strips?.[0]?.id || 'strip-1',
      isDirty: false,
    });
    toast.success('Hero design deleted');
  },

  createNewPreset: () => {
    const fresh = {
      name: `Custom Hero Preset ${get().designs.length + 1}`,
      isActive: false,
      estText: 'EST',
      estYear: '2026',
      logoUrl: '/logos/logo.png',
      description: 'Capture the moment, cherish the magic,\nrelive the love',
      ctaText: 'START',
      strips: JSON.parse(JSON.stringify(FALLBACK_HERO.strips)),
    };
    set({
      currentEditing: fresh,
      selectedStripId: fresh.strips[0]?.id || 'strip-1',
      isDirty: true,
    });
    toast.success('Created new draft hero preset. Make your changes and click Save!');
  },

  resetToDefault: () => {
    set({
      currentEditing: JSON.parse(JSON.stringify(FALLBACK_HERO)),
      selectedStripId: 'strip-1',
      isDirty: true,
    });
    toast.success('Reset settings to default studio style');
  },
}));
