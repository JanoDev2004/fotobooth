import { create } from 'zustand';
import {
  loadBoothDraft,
  saveCapturedPhotosDraft,
  saveEditorDraft,
  clearBoothDraft
} from '../utils/boothDraftDb';

let editorSaveTimer = null;

export const usePhotoboothStore = create((set, get) => ({
  // Navigation / Workflow Step (persisted in sessionStorage for refresh; cleared on tab/browser close)
  currentStep: (() => {
    try {
      const saved = sessionStorage.getItem('fotobooth_current_step');
      if (saved === 'camera' || saved === 'review' || saved === 'editor' || saved === 'export') {
        return saved;
      }
    } catch {}
    return 'camera';
  })(),
  setStep: (step) => {
    try {
      sessionStorage.setItem('fotobooth_current_step', step);
    } catch {}
    set({ currentStep: step });
  },

  // Camera & Capture Settings
  isCameraReady: false,
  setCameraReady: (ready) => set({ isCameraReady: ready }),
  countdownDuration: 3, // seconds
  setCountdownDuration: (seconds) => set({ countdownDuration: seconds }),
  isCountingDown: false,
  countdownCurrent: 0,
  setIsCountingDown: (val) => set({ isCountingDown: val }),
  setCountdownCurrent: (val) => set({ countdownCurrent: val }),

  // Visual Effects & Filters
  activeFilter: 'normal', // 'normal' | 'vintage' | 'grayscale' | 'warm' | 'cool' | 'blur' | 'glow'
  setActiveFilter: (filter) => set({ activeFilter: filter }),

  // AR & Segmentation Mode
  arMode: 'none', // 'none' | 'face-mesh' | 'glasses' | 'hat'
  setArMode: (mode) => set({ arMode: mode }),
  segmentationMode: 'none', // 'none' | 'remove' | 'blur' | 'replace'
  setSegmentationMode: (mode) => set({ segmentationMode: mode }),
  backgroundImageUrl: null,
  setBackgroundImageUrl: (url) => set({ backgroundImageUrl: url }),

  // Real-time AI Background Effects Configuration
  backgroundEffect: {
    type: 'none', // 'none' | 'blur' | 'color' | 'image' | 'transparent'
    blurAmount: 16,
    color: '#ffffff',
    imageUrl: null,
    templateId: null,
    isCustomUpload: false,
    customUploadName: null
  },
  setBackgroundEffect: (effect) =>
    set((state) => {
      const next =
        typeof effect === 'function'
          ? effect(state.backgroundEffect)
          : { ...state.backgroundEffect, ...effect };
      return {
        backgroundEffect: next,
        // Keep legacy properties in sync for compatibility
        segmentationMode:
          next.type === 'image'
            ? 'replace'
            : next.type === 'blur'
            ? 'blur'
            : next.type === 'transparent'
            ? 'remove'
            : 'none',
        backgroundImageUrl: next.imageUrl || null
      };
    }),

  // Layout, Template & Captures
  selectedLayout: (() => {
    try {
      const saved = localStorage.getItem('fotobooth_selected_layout');
      if (saved) return Number(saved);
    } catch {}
    return 4;
  })(),
  setSelectedLayout: (count) => {
    try {
      localStorage.setItem('fotobooth_selected_layout', String(count));
    } catch {}
    set({ selectedLayout: count });
  },
  selectedTemplate: (() => {
    try {
      const saved = localStorage.getItem('fotobooth_selected_template');
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      id: 'one-wish-willow',
      name: 'One Wish Willow',
      shots: 4,
      size: '6 × 2 in strip',
      category: 'Events',
      badge: 'HALLOWEEN',
      badgeColor: 'bg-amber-500',
      frameBg: '#991b1b',
      textColor: '#ffffff',
      layoutType: 'strip-4'
    };
  })(),
  setSelectedTemplate: (tpl) => {
    const shots = tpl?.shots || (tpl?.layoutType === 'grid-4' ? 4 : tpl?.layoutType === 'strip-3' ? 3 : tpl?.layoutType === 'strip-2' ? 2 : 4);
    try {
      localStorage.setItem('fotobooth_selected_template', JSON.stringify(tpl));
      localStorage.setItem('fotobooth_selected_layout', String(shots));
    } catch {}
    set({
      selectedTemplate: tpl,
      selectedLayout: shots
    });
  },
  // Multi-strip capture coordination (persisted in sessionStorage across refresh; cleared on close)
  stripCaptureMode: (() => {
    try {
      const saved = sessionStorage.getItem('fotobooth_strip_capture_mode');
      return saved ? JSON.parse(saved) : null;
    } catch {}
    return null;
  })(),
  pendingStripCommit: (() => {
    try {
      const saved = sessionStorage.getItem('fotobooth_pending_strip_commit');
      return saved ? JSON.parse(saved) : null;
    } catch {}
    return null;
  })(),

  capturedPhotos: [],
  editorDraft: null,
  isDraftHydrated: false,

  hydrateBoothDraft: async () => {
    if (get().isDraftHydrated) return;
    const { capturedPhotos, editorDraft } = await loadBoothDraft();
    const step = get().currentStep;
    const hasSavedStrips = Array.isArray(editorDraft?.stageStrips) && editorDraft.stageStrips.length > 0;
    const nextStep = step === 'editor' && capturedPhotos.length === 0 && !hasSavedStrips ? 'camera' : step;
    if (nextStep !== step) {
      try {
        sessionStorage.setItem('fotobooth_current_step', nextStep);
      } catch {}
    }
    set({
      capturedPhotos,
      editorDraft,
      currentStep: nextStep,
      isDraftHydrated: true
    });
  },

  addCapturedPhoto: (photoDataUrl) =>
    set((state) => {
      const nextPhotos = [...state.capturedPhotos, photoDataUrl];
      saveCapturedPhotosDraft(nextPhotos);
      return { capturedPhotos: nextPhotos };
    }),

  clearCapturedPhotos: () => {
    saveCapturedPhotosDraft([]);
    set({ capturedPhotos: [] });
  },

  startNewStripCapture: ({ mode = 'append', targetStripId = null, template = null } = {}) => {
    const nextMode = { mode, targetStripId };
    try {
      sessionStorage.setItem('fotobooth_strip_capture_mode', JSON.stringify(nextMode));
      sessionStorage.setItem('fotobooth_current_step', 'camera');
      sessionStorage.removeItem('fotobooth_pending_strip_commit');
    } catch {}
    if (template) {
      get().setSelectedTemplate(template);
    }
    saveCapturedPhotosDraft([]);
    set({
      stripCaptureMode: nextMode,
      pendingStripCommit: null,
      capturedPhotos: [],
      currentStep: 'camera'
    });
  },

  markPhotosReadyForCommit: () => {
    const currentMode = get().stripCaptureMode;
    const commit = {
      mode: currentMode?.mode || 'replace',
      targetStripId: currentMode?.targetStripId || null,
      batchId: Date.now()
    };
    try {
      sessionStorage.setItem('fotobooth_pending_strip_commit', JSON.stringify(commit));
    } catch {}
    set({ pendingStripCommit: commit });
  },

  clearPendingStripCommit: () => {
    try {
      sessionStorage.removeItem('fotobooth_pending_strip_commit');
      sessionStorage.removeItem('fotobooth_strip_capture_mode');
    } catch {}
    set({ pendingStripCommit: null, stripCaptureMode: null });
  },

  cancelStripCaptureMode: () => {
    try {
      sessionStorage.removeItem('fotobooth_pending_strip_commit');
      sessionStorage.removeItem('fotobooth_strip_capture_mode');
      sessionStorage.setItem('fotobooth_current_step', 'editor');
    } catch {}
    set({ pendingStripCommit: null, stripCaptureMode: null, currentStep: 'editor' });
  },

  resetAllBoothDrafts: () => {
    if (editorSaveTimer) {
      clearTimeout(editorSaveTimer);
      editorSaveTimer = null;
    }
    try {
      sessionStorage.removeItem('fotobooth_pending_strip_commit');
      sessionStorage.removeItem('fotobooth_strip_capture_mode');
    } catch {}
    clearBoothDraft();
    set({
      capturedPhotos: [],
      editorDraft: null,
      stripCaptureMode: null,
      pendingStripCommit: null
    });
  },

  setEditorDraft: (updater) =>
    set((state) => {
      const nextDraft = typeof updater === 'function' ? updater(state.editorDraft) : updater;
      if (editorSaveTimer) clearTimeout(editorSaveTimer);
      editorSaveTimer = setTimeout(() => {
        saveEditorDraft(nextDraft);
      }, 50);
      return { editorDraft: nextDraft };
    }),

  // Theme & Dark Mode (White 50%, Black 30%, Orange 10% / vice-versa in Dark Mode)
  darkMode: (() => {
    try {
      const saved = localStorage.getItem('fotobooth_dark');
      return saved !== null ? saved === 'true' : true; // Default dark or saved
    } catch {
      return true;
    }
  })(),
  toggleDarkMode: () =>
    set((state) => {
      const next = !state.darkMode;
      try {
        localStorage.setItem('fotobooth_dark', String(next));
      } catch { }
      return { darkMode: next };
    }),
  setDarkMode: (val) => {
    try {
      localStorage.setItem('fotobooth_dark', String(val));
    } catch { }
    set({ darkMode: val });
  },

  // Cloudinary / Session status
  sessionId: null,
  setSessionId: (id) => set({ sessionId: id }),
  isUploading: false,
  setIsUploading: (uploading) => set({ isUploading: uploading }),
  finalPhotoUrl: null,
  setFinalPhotoUrl: (url) => set({ finalPhotoUrl: url })
}));
