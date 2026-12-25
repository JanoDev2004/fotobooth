import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SlidersHorizontal, X, Download, Share2, Bot } from 'lucide-react';
import toast from 'react-hot-toast';
import axiosInstance from '../lib/axios';
import { STICKER_PACKS } from '../utils/stickerPacks';
import { usePhotoboothStore } from '../stores/usePhotoboothStore';
import { useHeroSlideStore } from '../stores/useHeroSlideStore';
import { TEMPLATES } from '../utils/templateDefinitions';
import {
  STAGE_WIDTH,
  STAGE_HEIGHT,
  STAGE_BG_PRESETS,
  PHOTO_FILTERS,
  getContrastTextColor,
  loadImageAsync,
  drawContainSticker,
  computeStripCanvasMetrics,
  getStripBaseScale,
  getDefaultActiveColor,
  getColorOptionsForTemplate,
  renderCapturedPhotostrip
} from '../utils/photostripRenderer';
import PhotoStripAiPanel from './photo-editor/PhotoStripAiPanel';
import PhotoStripLeftPanel from './photo-editor/PhotoStripLeftPanel';
import PhotoStripRightPanel from './photo-editor/PhotoStripRightPanel';
import StripTemplateModal from './photo-editor/StripTemplateModal';
import PostDownloadFeedbackModal from './photo-editor/PostDownloadFeedbackModal';
import SaveToGalleryModal from './photo-editor/SaveToGalleryModal';

export default function PhotoStripEditor() {
  const {
    capturedPhotos,
    selectedTemplate,
    darkMode,
    editorDraft,
    setEditorDraft,
    pendingStripCommit,
    clearPendingStripCommit,
    startNewStripCapture
  } = usePhotoboothStore();

  const currentTpl = selectedTemplate || TEMPLATES[0];

  const [stageStrips, setStageStrips] = useState(() =>
    Array.isArray(editorDraft?.stageStrips) ? editorDraft.stageStrips : []
  );
  const [selectedStripId, setSelectedStripId] = useState(
    () => editorDraft?.selectedStripId || editorDraft?.stageStrips?.[0]?.id || null
  );
  const [stageStickers, setStageStickers] = useState(() =>
    Array.isArray(editorDraft?.stageStickers) ? editorDraft.stageStickers : []
  );
  const [selectedStickerId, setSelectedStickerId] = useState(null);

  const [stageBg, setStageBg] = useState(() =>
    editorDraft?.stageBg || {
      id: 'default-clean',
      type: 'color',
      color: darkMode ? '#14161e' : '#ffffff',
      colors: null,
      imageUrl: null,
      imageName: '',
      fit: 'cover'
    }
  );

  // Customize & AI UI state: desktop toggles inline three-column layout (both open by default on desktop); mobile uses slide-in drawers
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [desktopPanelOpen, setDesktopPanelOpen] = useState(true);
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const [aiPanelOpen, setAiPanelOpen] = useState(true);
  const MAX_AI_PROMPTS = 3;
  const AI_QUOTA_KEY = 'fotobooth_ai_quota_v1';
  const AI_COOLDOWN_MS = 24 * 60 * 60 * 1000;

  const [aiMessages, setAiMessages] = useState([]);
  const [aiPromptCount, setAiPromptCount] = useState(() => {
    try {
      const raw = localStorage.getItem(AI_QUOTA_KEY);
      if (!raw) return 0;
      const parsed = JSON.parse(raw);
      if (parsed?.resetAt && Date.now() >= parsed.resetAt) {
        localStorage.removeItem(AI_QUOTA_KEY);
        return 0;
      }
      return Math.min(MAX_AI_PROMPTS, Math.max(0, Number(parsed?.count) || 0));
    } catch {
      return 0;
    }
  });
  const [isAiGenerating, setIsAiGenerating] = useState(false);

  const persistAiQuota = (nextCount) => {
    try {
      const existingRaw = localStorage.getItem(AI_QUOTA_KEY);
      const existing = existingRaw ? JSON.parse(existingRaw) : {};
      const resetAt =
        nextCount >= MAX_AI_PROMPTS
          ? existing?.resetAt && existing.resetAt > Date.now()
            ? existing.resetAt
            : Date.now() + AI_COOLDOWN_MS
          : null;
      localStorage.setItem(AI_QUOTA_KEY, JSON.stringify({ count: nextCount, resetAt }));
    } catch {}
  };
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [feedbackModalState, setFeedbackModalState] = useState({
    open: false,
    downloadType: 'with-background'
  });

  const [stripGesture, setStripGesture] = useState(null);
  const [stickerGesture, setStickerGesture] = useState(null);
  const [downloadMenuOpen, setDownloadMenuOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [iosSavePreview, setIosSavePreview] = useState(null); // { url, blob, filename, downloadType }
  const { submitHeroSlide, submitting: isSavingToCloud } = useHeroSlideStore();

  const isIOSDevice = () => {
    if (typeof navigator === 'undefined') return false;
    return (
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    );
  };

  const canvasToPngBlob = (canvas) =>
    new Promise((resolve) => {
      canvas.toBlob((blob) => {
        if (blob) {
          resolve(blob);
          return;
        }
        try {
          const dataUrl = canvas.toDataURL('image/png', 1.0);
          const [header, base64] = dataUrl.split(',');
          const mime = header.match(/:(.*?);/)?.[1] || 'image/png';
          const binary = atob(base64);
          const bytes = new Uint8Array(binary.length);
          for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
          resolve(new Blob([bytes], { type: mime }));
        } catch {
          resolve(null);
        }
      }, 'image/png', 1.0);
    });

  const closeIosSavePreview = () => {
    if (iosSavePreview?.url) {
      URL.revokeObjectURL(iosSavePreview.url);
    }
    const type = iosSavePreview?.downloadType || 'strip-only';
    setIosSavePreview(null);
    setTimeout(() => {
      setFeedbackModalState({ open: true, downloadType: type });
    }, 300);
  };

  const exportCanvasToDevice = async (outCanvas, filename, downloadType, successMessage) => {
    const blob = await canvasToPngBlob(outCanvas);
    if (!blob) throw new Error('Failed to generate PNG image');

    if (isIOSDevice()) {
      const file = new File([blob], filename, { type: 'image/png' });
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: filename });
          toast.success('Saved! Choose "Save Image" to add to Photos.');
          setTimeout(() => {
            setFeedbackModalState({ open: true, downloadType });
          }, 450);
          return;
        } catch (shareErr) {
          if (shareErr?.name === 'AbortError') {
            return;
          }
          // Fall through to iOS preview modal if async gesture expired
        }
      }

      const previewUrl = URL.createObjectURL(blob);
      setIosSavePreview({ url: previewUrl, blob, filename, downloadType });
      return;
    }

    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = filename;
    link.href = blobUrl;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);

    toast.success(successMessage);
    setTimeout(() => {
      setFeedbackModalState({ open: true, downloadType });
    }, 450);
  };

  const stageBgInputRef = useRef(null);
  const stripUploadInputRef = useRef(null);
  const downloadMenuRef = useRef(null);
  const committedBatchRef = useRef(editorDraft?.lastCommittedBatchId || null);

  // Responsive stage auto-fit scale for 9:16 portrait preview
  const [stageScale, setStageScale] = useState(1);

  useEffect(() => {
    const updateScale = () => {
      if (typeof window === 'undefined') return;
      const screenW = window.innerWidth;
      const screenH = window.innerHeight;
      const isDesktop = screenW >= 1024;
      const availableW = isDesktop ? Math.min(screenW * 0.38, 400) : Math.min(screenW - 36, 360);
      const availableH = isDesktop ? Math.max(340, screenH - 115) : Math.max(340, screenH * 0.62);

      const scaleW = availableW / STAGE_WIDTH;
      const scaleH = availableH / STAGE_HEIGHT;
      const nextScale = Math.min(1, scaleW, scaleH);
      setStageScale(Math.max(0.42, Number(nextScale.toFixed(3))));
    };

    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  // Commit incoming captured photos (first shoot, append extra strip, or retake selected strip)
  useEffect(() => {
    const commit = pendingStripCommit;
    const isFreshBatch = Boolean(commit && commit.batchId !== committedBatchRef.current && capturedPhotos.length > 0);
    const needsInitialBootstrap = !commit && stageStrips.length === 0 && capturedPhotos.length > 0;

    if (!isFreshBatch && !needsInitialBootstrap) return;

    const batchId = commit?.batchId || Date.now();
    committedBatchRef.current = batchId;

    const { canvasWidth, canvasHeight } = computeStripCanvasMetrics(currentTpl);
    const mode = commit?.mode || 'replace';
    const targetStripId = commit?.targetStripId || null;
    const defaultColor = getDefaultActiveColor(currentTpl);

    const newStripId = `strip-${batchId}`;
    let offset = { x: 0, y: 0 };
    if (mode === 'append' && stageStrips.length > 0) {
      const nudge = ((stageStrips.length % 4) - 1) * 26 + 24;
      offset = { x: nudge, y: Math.min(60, stageStrips.length * 18) };
    }

    const newStrip = {
      id: newStripId,
      kind: 'captured',
      name: currentTpl.name,
      template: currentTpl,
      photos: [...capturedPhotos],
      activeColor: defaultColor,
      activePhotoFilter: 'none',
      width: canvasWidth,
      height: canvasHeight,
      previewUrl: null,
      x: offset.x,
      y: offset.y,
      scale: 1,
      rotation: 0
    };

    setStageStrips((prev) => {
      if (mode === 'append') {
        return [...prev, newStrip];
      }
      if (mode === 'retake' && targetStripId && prev.some((s) => s.id === targetStripId)) {
        return prev.map((s) =>
          s.id === targetStripId
            ? { ...newStrip, id: targetStripId, x: s.x, y: s.y, scale: s.scale, rotation: s.rotation }
            : s
        );
      }
      return [newStrip];
    });

    const finalId = mode === 'retake' && targetStripId ? targetStripId : newStripId;
    setSelectedStripId(finalId);
    if (commit) {
      clearPendingStripCommit();
    }

    renderCapturedPhotostrip({
      template: currentTpl,
      photos: [...capturedPhotos],
      activeColor: defaultColor,
      filterId: 'none'
    }).then(({ previewUrl, width, height }) => {
      setStageStrips((prev) =>
        prev.map((s) => (s.id === finalId ? { ...s, previewUrl, width, height } : s))
      );
    });
  }, [pendingStripCommit, capturedPhotos, currentTpl, stageStrips.length, clearPendingStripCommit]);

  // Render any captured strips missing previewUrl (safety fallback on hydration)
  useEffect(() => {
    stageStrips.forEach((strip) => {
      if (strip.kind === 'captured' && !strip.previewUrl && strip.template && strip.photos?.length) {
        renderCapturedPhotostrip({
          template: strip.template,
          photos: strip.photos,
          activeColor: strip.activeColor,
          filterId: strip.activePhotoFilter || 'none'
        }).then(({ previewUrl, width, height }) => {
          setStageStrips((prev) =>
            prev.map((s) => (s.id === strip.id && !s.previewUrl ? { ...s, previewUrl, width, height } : s))
          );
        });
      }
    });
  }, [stageStrips]);

  // Keep 'default-clean' stage background synced with dark/light toggle
  useEffect(() => {
    setStageBg((prev) => {
      if (prev.id !== 'default-clean') return prev;
      return { ...prev, color: darkMode ? '#14161e' : '#ffffff' };
    });
  }, [darkMode]);

  // Persist editor state automatically across browser refresh
  useEffect(() => {
    setEditorDraft({
      stageStrips,
      selectedStripId,
      stageStickers,
      stageBg,
      lastCommittedBatchId: committedBatchRef.current
    });
  }, [stageStrips, selectedStripId, stageStickers, stageBg, setEditorDraft]);

  // Close download dropdown on outside click
  useEffect(() => {
    const handleOutside = (e) => {
      if (downloadMenuRef.current && !downloadMenuRef.current.contains(e.target)) {
        setDownloadMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // Dragging, resizing & tilting selected strip directly on the 9:16 stage
  useEffect(() => {
    if (!stripGesture) return;

    const handleMove = (clientX, clientY) => {
      if (stripGesture.mode === 'drag') {
        const dx = (clientX - stripGesture.startX) / stageScale;
        const dy = (clientY - stripGesture.startY) / stageScale;
        const clampedX = Math.max(-160, Math.min(160, Math.round(stripGesture.initialX + dx)));
        const clampedY = Math.max(-260, Math.min(260, Math.round(stripGesture.initialY + dy)));
        setStageStrips((prev) =>
          prev.map((s) => (s.id === stripGesture.id ? { ...s, x: clampedX, y: clampedY } : s))
        );
      } else if (stripGesture.mode === 'scale') {
        const dist = Math.hypot(clientX - stripGesture.centerX, clientY - stripGesture.centerY);
        const ratio = dist / Math.max(18, stripGesture.startDist);
        const nextScale = Math.max(0.35, Math.min(1.5, Number((stripGesture.initialScale * ratio).toFixed(2))));
        setStageStrips((prev) =>
          prev.map((s) => (s.id === stripGesture.id ? { ...s, scale: nextScale } : s))
        );
      } else if (stripGesture.mode === 'rotate') {
        const angle = (Math.atan2(clientY - stripGesture.centerY, clientX - stripGesture.centerX) * 180) / Math.PI;
        let delta = angle - stripGesture.startAngle;
        while (delta > 180) delta -= 360;
        while (delta < -180) delta += 360;
        const nextRotation = Math.max(-180, Math.min(180, Math.round(stripGesture.initialRotation + delta)));
        setStageStrips((prev) =>
          prev.map((s) => (s.id === stripGesture.id ? { ...s, rotation: nextRotation } : s))
        );
      }
    };

    const onMouseMove = (e) => handleMove(e.clientX, e.clientY);
    const onTouchMove = (e) => {
      if (e.touches.length > 0) handleMove(e.touches[0].clientX, e.touches[0].clientY);
    };
    const onUp = () => setStripGesture(null);

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onUp);
    };
  }, [stripGesture, stageScale]);

  const startStripDrag = (strip, clientX, clientY) => {
    setSelectedStripId(strip.id);
    setStripGesture({
      id: strip.id,
      mode: 'drag',
      startX: clientX,
      startY: clientY,
      initialX: strip.x,
      initialY: strip.y
    });
  };

  const startStripTransform = (strip, mode, clientX, clientY, centerX, centerY) => {
    const startDist = Math.hypot(clientX - centerX, clientY - centerY);
    const startAngle = (Math.atan2(clientY - centerY, clientX - centerX) * 180) / Math.PI;
    setSelectedStripId(strip.id);
    setStripGesture({
      id: strip.id,
      mode,
      centerX,
      centerY,
      startDist,
      initialScale: strip.scale,
      startAngle,
      initialRotation: strip.rotation
    });
  };

  // Dragging, resizing & rotating stage-wide stickers
  useEffect(() => {
    if (!stickerGesture) return;

    const handleMove = (clientX, clientY) => {
      if (stickerGesture.mode === 'drag') {
        const dx = (clientX - stickerGesture.startX) / stageScale;
        const dy = (clientY - stickerGesture.startY) / stageScale;
        const clampedX = Math.max(-170, Math.min(170, Math.round(stickerGesture.initialX + dx)));
        const clampedY = Math.max(-310, Math.min(310, Math.round(stickerGesture.initialY + dy)));
        setStageStickers((prev) =>
          prev.map((s) => (s.id === stickerGesture.id ? { ...s, x: clampedX, y: clampedY } : s))
        );
      } else if (stickerGesture.mode === 'scale') {
        const dist = Math.hypot(clientX - stickerGesture.centerX, clientY - stickerGesture.centerY);
        const ratio = dist / Math.max(12, stickerGesture.startDist);
        const nextScale = Math.max(0.35, Math.min(2.4, Number((stickerGesture.initialScale * ratio).toFixed(2))));
        setStageStickers((prev) =>
          prev.map((s) => (s.id === stickerGesture.id ? { ...s, scale: nextScale } : s))
        );
      } else if (stickerGesture.mode === 'rotate') {
        const angle = (Math.atan2(clientY - stickerGesture.centerY, clientX - stickerGesture.centerX) * 180) / Math.PI;
        let delta = angle - stickerGesture.startAngle;
        while (delta > 180) delta -= 360;
        while (delta < -180) delta += 360;
        const nextRotation = Math.max(-180, Math.min(180, Math.round(stickerGesture.initialRotation + delta)));
        setStageStickers((prev) =>
          prev.map((s) => (s.id === stickerGesture.id ? { ...s, rotation: nextRotation } : s))
        );
      }
    };

    const onMouseMove = (e) => handleMove(e.clientX, e.clientY);
    const onTouchMove = (e) => {
      if (e.touches.length > 0) handleMove(e.touches[0].clientX, e.touches[0].clientY);
    };
    const onUp = () => setStickerGesture(null);

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onUp);
    };
  }, [stickerGesture, stageScale]);

  const startStickerDrag = (stk, clientX, clientY) => {
    setStickerGesture({
      id: stk.id,
      mode: 'drag',
      startX: clientX,
      startY: clientY,
      initialX: stk.x,
      initialY: stk.y
    });
  };

  const startStickerTransform = (stk, mode, clientX, clientY, centerX, centerY) => {
    const startDist = Math.hypot(clientX - centerX, clientY - centerY);
    const startAngle = (Math.atan2(clientY - centerY, clientX - centerX) * 180) / Math.PI;
    setStickerGesture({
      id: stk.id,
      mode,
      centerX,
      centerY,
      startDist,
      initialScale: stk.scale,
      startAngle,
      initialRotation: stk.rotation
    });
  };

  const selectedStrip = useMemo(
    () => stageStrips.find((s) => s.id === selectedStripId) || stageStrips[stageStrips.length - 1] || null,
    [stageStrips, selectedStripId]
  );

  const colorOptions = useMemo(() => {
    if (selectedStrip?.kind === 'captured' && selectedStrip.template) {
      return getColorOptionsForTemplate(selectedStrip.template);
    }
    return getColorOptionsForTemplate(currentTpl);
  }, [selectedStrip, currentTpl]);

  // --- Strip Actions (Filter, Frame Color, Position, Layers, Upload, Choose, Take New) ---

  const reRenderCapturedStrip = async (strip, nextColor, nextFilterId, nextTemplate = strip.template) => {
    const { previewUrl, width, height } = await renderCapturedPhotostrip({
      template: nextTemplate,
      photos: strip.photos,
      activeColor: nextColor,
      filterId: nextFilterId
    });
    setStageStrips((prev) =>
      prev.map((s) => (s.id === strip.id ? { ...s, previewUrl, width, height } : s))
    );
  };

  const handlePhotoFilterChange = (filterId) => {
    if (!selectedStrip) return;
    setStageStrips((prev) =>
      prev.map((s) => (s.id === selectedStrip.id ? { ...s, activePhotoFilter: filterId } : s))
    );
    if (selectedStrip.kind === 'captured') {
      reRenderCapturedStrip(selectedStrip, selectedStrip.activeColor, filterId);
    }
  };

  const handleColorChange = (colorObj) => {
    if (!selectedStrip || selectedStrip.kind !== 'captured') return;
    setStageStrips((prev) =>
      prev.map((s) => (s.id === selectedStrip.id ? { ...s, activeColor: colorObj } : s))
    );
    reRenderCapturedStrip(selectedStrip, colorObj, selectedStrip.activePhotoFilter);
  };

  const handleCustomFrameColor = (hex) => {
    const textColor =
      selectedStrip?.activeColor?.id === 'custom-picker'
        ? selectedStrip.activeColor.text
        : getContrastTextColor(hex);
    handleColorChange({
      id: 'custom-picker',
      label: 'Custom Color',
      bg: hex,
      text: textColor
    });
  };

  const handleUpdateSelectedStripPos = (patch) => {
    if (!selectedStrip) return;
    setStageStrips((prev) =>
      prev.map((s) => (s.id === selectedStrip.id ? { ...s, ...patch } : s))
    );
  };

  const handleBringStripForward = (id) => {
    setStageStrips((prev) => {
      const idx = prev.findIndex((s) => s.id === id);
      if (idx === -1 || idx === prev.length - 1) return prev;
      const next = [...prev];
      const [item] = next.splice(idx, 1);
      next.push(item);
      return next;
    });
  };

  const handleDeleteStrip = (id) => {
    setStageStrips((prev) => {
      const next = prev.filter((s) => s.id !== id);
      if (selectedStripId === id) {
        setSelectedStripId(next[next.length - 1]?.id || null);
      }
      return next;
    });
  };

  const handleTakeAnotherStrip = () => {
    setDrawerOpen(false);
    setDesktopPanelOpen(false);
    startNewStripCapture({ mode: 'append' });
  };

  const handleRetake = () => {
    setDrawerOpen(false);
    setDesktopPanelOpen(false);
    startNewStripCapture({
      mode: selectedStrip ? 'retake' : 'append',
      targetStripId: selectedStrip?.id || null
    });
  };

  const handleUploadSavedStrip = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file (PNG, JPG, WebP)');
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      toast.error('Image size exceeds 15MB limit');
      return;
    }

    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target?.result;
      if (typeof dataUrl !== 'string') return;
      const img = await loadImageAsync(dataUrl);
      const natW = img?.naturalWidth || 240;
      const natH = img?.naturalHeight || 600;
      // Normalize uploaded image aspect onto clean ~240 logical width
      const logicalW = 240;
      const logicalH = Math.round((natH / Math.max(1, natW)) * logicalW);
      const nudge = stageStrips.length > 0 ? 22 * (stageStrips.length % 3) : 0;

      const uploadedStrip = {
        id: `strip-up-${Date.now()}`,
        kind: 'uploaded',
        name: file.name.replace(/\.[^.]+$/, '') || 'Uploaded Strip',
        src: dataUrl,
        width: logicalW,
        height: logicalH,
        x: nudge,
        y: nudge,
        scale: 1,
        rotation: 0,
        activePhotoFilter: 'none'
      };

      setStageStrips((prev) => [...prev, uploadedStrip]);
      setSelectedStripId(uploadedStrip.id);
      if (drawerOpen) setDrawerOpen(false);
      toast.success(`Added "${file.name}" to stage!`);
    };
    reader.readAsDataURL(file);
  };

  // Swap frame on currently selected captured strip
  const handleSwapSelectedTemplate = async (tpl) => {
    if (!selectedStrip || selectedStrip.kind !== 'captured') return;
    const nextColor = getDefaultActiveColor(tpl);
    const { canvasWidth, canvasHeight } = computeStripCanvasMetrics(tpl);

    setStageStrips((prev) =>
      prev.map((s) =>
        s.id === selectedStrip.id
          ? {
            ...s,
            name: tpl.name,
            template: tpl,
            activeColor: nextColor,
            width: canvasWidth,
            height: canvasHeight,
            previewUrl: null
          }
          : s
      )
    );

    const { previewUrl, width, height } = await renderCapturedPhotostrip({
      template: tpl,
      photos: selectedStrip.photos,
      activeColor: nextColor,
      filterId: selectedStrip.activePhotoFilter || 'none'
    });
    setStageStrips((prev) =>
      prev.map((s) => (s.id === selectedStrip.id ? { ...s, previewUrl, width, height } : s))
    );
    toast.success(`Switched frame to ${tpl.name}!`);
  };

  // Add a second movable strip reusing photos from selected/existing strip or store
  const reusablePhotos = useMemo(() => {
    if (selectedStrip?.kind === 'captured' && selectedStrip.photos?.length) {
      return selectedStrip.photos;
    }
    const anyCaptured = stageStrips.find((s) => s.kind === 'captured' && s.photos?.length);
    return anyCaptured?.photos || capturedPhotos;
  }, [selectedStrip, stageStrips, capturedPhotos]);

  const handleAddNewStripWithPhotos = async (tpl) => {
    if (!reusablePhotos || reusablePhotos.length === 0) return;
    const nextColor = getDefaultActiveColor(tpl);
    const { canvasWidth, canvasHeight } = computeStripCanvasMetrics(tpl);
    const newId = `strip-${Date.now()}`;
    const nudge = stageStrips.length > 0 ? 28 : 0;

    const draftStrip = {
      id: newId,
      kind: 'captured',
      name: tpl.name,
      template: tpl,
      photos: [...reusablePhotos],
      activeColor: nextColor,
      activePhotoFilter: 'none',
      width: canvasWidth,
      height: canvasHeight,
      previewUrl: null,
      x: nudge,
      y: 16,
      scale: 1,
      rotation: 0
    };

    setStageStrips((prev) => [...prev, draftStrip]);
    setSelectedStripId(newId);

    const { previewUrl, width, height } = await renderCapturedPhotostrip({
      template: tpl,
      photos: reusablePhotos,
      activeColor: nextColor,
      filterId: 'none'
    });
    setStageStrips((prev) =>
      prev.map((s) => (s.id === newId ? { ...s, previewUrl, width, height } : s))
    );
    toast.success(`Added ${tpl.name} strip to stage!`);
  };

  const handleAddNewStripWithCamera = (tpl) => {
    setDrawerOpen(false);
    setDesktopPanelOpen(false);
    startNewStripCapture({ mode: 'append', template: tpl });
  };

  // --- Stage Background Handlers ---

  const handleSelectStagePreset = (preset) => {
    setStageBg({
      id: preset.id,
      type: preset.type,
      color: preset.id === 'default-clean' ? (darkMode ? preset.darkColor : preset.color) : preset.color || '#ffffff',
      colors: preset.colors || null,
      imageUrl: null,
      imageName: '',
      fit: 'cover'
    });
  };

  const handleStageCustomColor = (hex) => {
    setStageBg({
      id: 'custom-color',
      type: 'color',
      color: hex,
      colors: null,
      imageUrl: null,
      imageName: '',
      fit: 'cover'
    });
  };

  const handleStageBgUpload = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file (PNG, JPG, WebP, SVG)');
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      toast.error('Image size exceeds 15MB limit');
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result;
      if (typeof dataUrl !== 'string') return;
      setStageBg((prev) => ({
        ...prev,
        id: 'custom-upload',
        type: 'image',
        imageUrl: dataUrl,
        imageName: file.name
      }));
      toast.success(`Loaded "${file.name}" as stage background!`);
    };
    reader.readAsDataURL(file);
  };

  const handleClearStageBgImage = () => {
    handleSelectStagePreset(STAGE_BG_PRESETS[0]);
    toast.success('Reverted to default stage background');
  };

  // --- Stage-Wide Stickers ---

  const handleAddSticker = (stickerSrc) => {
    const newSticker = {
      id: `stk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      src: stickerSrc,
      x: Math.round((Math.random() - 0.5) * 60),
      y: Math.round((Math.random() - 0.5) * 100),
      size: 64,
      scale: 1,
      rotation: 0
    };
    setStageStickers((prev) => [...prev, newSticker]);
    setSelectedStickerId(newSticker.id);
    if (drawerOpen) setDrawerOpen(false);
  };

  const handleUpdateSticker = (id, patch) => {
    setStageStickers((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const handleBringStickerForward = (id) => {
    setStageStickers((prev) => {
      const idx = prev.findIndex((s) => s.id === id);
      if (idx === -1 || idx === prev.length - 1) return prev;
      const next = [...prev];
      const [item] = next.splice(idx, 1);
      next.push(item);
      return next;
    });
  };

  const handleDeleteSticker = (id) => {
    setStageStickers((prev) => prev.filter((s) => s.id !== id));
    if (selectedStickerId === id) setSelectedStickerId(null);
  };

  const handleDeleteSelected = () => {
    if (!selectedStickerId) return;
    handleDeleteSticker(selectedStickerId);
  };

  // --- High-Res Exports ---

  const handleDownloadStripOnly = async () => {
    if (!selectedStrip || isExporting) return;
    setDownloadMenuOpen(false);
    setSelectedStickerId(null);
    setIsExporting(true);

    try {
      const srcUrl = selectedStrip.kind === 'uploaded' ? selectedStrip.src : selectedStrip.previewUrl;
      const stripImg = await loadImageAsync(srcUrl);
      if (!stripImg) throw new Error('Strip image not ready');

      const exportMult = 3;
      const outW =
        selectedStrip.kind === 'uploaded'
          ? stripImg.naturalWidth || selectedStrip.width * exportMult
          : selectedStrip.width * exportMult;
      const outH =
        selectedStrip.kind === 'uploaded'
          ? stripImg.naturalHeight || selectedStrip.height * exportMult
          : selectedStrip.height * exportMult;

      const outCanvas = document.createElement('canvas');
      outCanvas.width = outW;
      outCanvas.height = outH;
      const ctx = outCanvas.getContext('2d');
      if (!ctx) throw new Error('Canvas 2D unavailable');

      const uploadedFilter =
        selectedStrip.kind === 'uploaded' && selectedStrip.activePhotoFilter !== 'none'
          ? PHOTO_FILTERS.find((f) => f.id === selectedStrip.activePhotoFilter)?.css || 'none'
          : 'none';
      if (uploadedFilter !== 'none') {
        ctx.filter = uploadedFilter;
      }
      ctx.drawImage(stripImg, 0, 0, outW, outH);
      ctx.filter = 'none';

      // Composite stickers overlapping this strip
      if (stageStickers.length > 0) {
        const baseScale = getStripBaseScale(selectedStrip.width, selectedStrip.height);
        const stripVisualScale = baseScale * selectedStrip.scale;
        const unitToOutX = outW / selectedStrip.width;
        const unitToOutY = outH / selectedStrip.height;
        const theta = (selectedStrip.rotation * Math.PI) / 180;
        const cosNeg = Math.cos(-theta);
        const sinNeg = Math.sin(-theta);

        for (const stk of stageStickers) {
          const stkImg = await loadImageAsync(stk.src);
          if (!stkImg) continue;
          const dx = stk.x - selectedStrip.x;
          const dy = stk.y - selectedStrip.y;
          const rx = dx * cosNeg - dy * sinNeg;
          const ry = dx * sinNeg + dy * cosNeg;
          const lx = rx / stripVisualScale;
          const ly = ry / stripVisualScale;

          ctx.save();
          ctx.translate((selectedStrip.width / 2 + lx) * unitToOutX, (selectedStrip.height / 2 + ly) * unitToOutY);
          ctx.rotate(((stk.rotation - selectedStrip.rotation) * Math.PI) / 180);
          drawContainSticker(ctx, stkImg, (stk.size * stk.scale / stripVisualScale) * unitToOutX);
          ctx.restore();
        }
      }

      const filename = `${selectedStrip.name?.toLowerCase().replace(/\s+/g, '-') || 'fotobooth'}-strip-${Date.now()}.png`;
      await exportCanvasToDevice(outCanvas, filename, 'strip-only', 'Downloaded photostrip!');
    } catch (err) {
      console.error('Strip export error:', err);
      toast.error('Could not export photostrip');
    } finally {
      setIsExporting(false);
    }
  };

  const buildCompositeStageCanvas = async () => {
    const exportMult = 3; // 360x640 -> 1080x1920 Instagram Story
    const exportW = STAGE_WIDTH * exportMult;
    const exportH = STAGE_HEIGHT * exportMult;
    const outCanvas = document.createElement('canvas');
    outCanvas.width = exportW;
    outCanvas.height = exportH;
    const ctx = outCanvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D unavailable');

    // 1. Draw stage background
    if (stageBg.type === 'image' && stageBg.imageUrl) {
      ctx.fillStyle = stageBg.color || '#ffffff';
      ctx.fillRect(0, 0, exportW, exportH);
      const bgImg = await loadImageAsync(stageBg.imageUrl);
      if (bgImg) {
        const imgRatio = (bgImg.naturalWidth || 1) / (bgImg.naturalHeight || 1);
        const targetRatio = exportW / exportH;
        let dw = exportW;
        let dh = exportH;
        let dx = 0;
        let dy = 0;
        if (stageBg.fit === 'contain') {
          if (imgRatio > targetRatio) {
            dh = exportW / imgRatio;
            dy = (exportH - dh) / 2;
          } else {
            dw = exportH * imgRatio;
            dx = (exportW - dw) / 2;
          }
        } else if (imgRatio > targetRatio) {
          dw = exportH * imgRatio;
          dx = (exportW - dw) / 2;
        } else {
          dh = exportW / imgRatio;
          dy = (exportH - dh) / 2;
        }
        ctx.drawImage(bgImg, dx, dy, dw, dh);
      }
    } else if (stageBg.type === 'gradient' && Array.isArray(stageBg.colors)) {
      const grad = ctx.createLinearGradient(0, 0, exportW, exportH);
      grad.addColorStop(0, stageBg.colors[0]);
      grad.addColorStop(1, stageBg.colors[1]);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, exportW, exportH);
    } else {
      ctx.fillStyle = stageBg.color || '#ffffff';
      ctx.fillRect(0, 0, exportW, exportH);
    }

    // 2. Draw all movable photostrip layers in z-order
    for (const strip of stageStrips) {
      const srcUrl = strip.kind === 'uploaded' ? strip.src : strip.previewUrl;
      const stripImg = await loadImageAsync(srcUrl);
      if (!stripImg) continue;

      const baseScale = getStripBaseScale(strip.width, strip.height);
      const drawW = strip.width * baseScale * strip.scale * exportMult;
      const drawH = strip.height * baseScale * strip.scale * exportMult;

      ctx.save();
      ctx.translate(exportW / 2 + strip.x * exportMult, exportH / 2 + strip.y * exportMult);
      ctx.rotate((strip.rotation * Math.PI) / 180);
      ctx.shadowColor = 'rgba(0, 0, 0, 0.22)';
      ctx.shadowBlur = 24 * exportMult;
      ctx.shadowOffsetY = 8 * exportMult;

      const uploadedFilter =
        strip.kind === 'uploaded' && strip.activePhotoFilter !== 'none'
          ? PHOTO_FILTERS.find((f) => f.id === strip.activePhotoFilter)?.css || 'none'
          : 'none';
      if (uploadedFilter !== 'none') {
        ctx.filter = uploadedFilter;
      }
      ctx.drawImage(stripImg, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.filter = 'none';
      ctx.restore();
    }

    // 3. Draw stage-wide stickers
    for (const stk of stageStickers) {
      const stkImg = await loadImageAsync(stk.src);
      if (!stkImg) continue;
      ctx.save();
      ctx.translate(exportW / 2 + stk.x * exportMult, exportH / 2 + stk.y * exportMult);
      ctx.rotate((stk.rotation * Math.PI) / 180);
      drawContainSticker(ctx, stkImg, stk.size * stk.scale * exportMult);
      ctx.restore();
    }

    return outCanvas;
  };

  const handleDownloadWithBackground = async () => {
    if (stageStrips.length === 0 || isExporting) return;

    setDownloadMenuOpen(false);
    setSelectedStickerId(null);
    setIsExporting(true);

    try {
      const outCanvas = await buildCompositeStageCanvas();
      const filename = `fotobooth-story-${Date.now()}.png`;
      await exportCanvasToDevice(outCanvas, filename, 'with-background', 'Downloaded Instagram Story PNG!');
    } catch (err) {
      console.error('Composite export error:', err);
      toast.error('Could not export with background');
    } finally {
      setIsExporting(false);
    }
  };

  const handleConfirmSaveToCloud = async ({ title, caption, authorName, agreedToTerms }) => {
    if (stageStrips.length === 0) return;
    setSelectedStickerId(null);
    try {
      const outCanvas = await buildCompositeStageCanvas();
      const blob = await canvasToPngBlob(outCanvas);
      if (!blob) throw new Error('Failed to render photostrip image');

      await submitHeroSlide({
        blob,
        title,
        caption,
        authorName,
        agreedToTerms,
      });
      setIsSaveModalOpen(false);
      toast.success('Saved! An admin can now feature your photostrip on the homepage.');
    } catch (err) {
      toast.error(err.message || 'Could not save photostrip');
    }
  };

  const selectedSticker = stageStickers.find((s) => s.id === selectedStickerId) || null;

  // --- Gemini AI Design Assistant ---

  const stickerLookup = useMemo(() => {
    const map = new Map();
    for (const pack of STICKER_PACKS) {
      for (const stk of pack.stickers) {
        map.set(stk.id, stk);
      }
    }
    return map;
  }, []);

  const applyAiDesign = async (design) => {
    if (!design) return;

    // 1. Apply Stage Background
    if (design.stageBg) {
      if (design.stageBg.type === 'svg' && design.stageBg.svg) {
        const svgUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(design.stageBg.svg)}`;
        setStageBg({
          id: `ai-svg-${Date.now()}`,
          type: 'image',
          color: darkMode ? '#14161e' : '#ffffff',
          colors: null,
          imageUrl: svgUrl,
          imageName: 'AI Stage Background',
          fit: 'cover',
        });
      } else if (design.stageBg.type === 'gradient' && Array.isArray(design.stageBg.colors)) {
        setStageBg({
          id: `ai-grad-${Date.now()}`,
          type: 'gradient',
          color: design.stageBg.colors[0] || '#38bdf8',
          colors: design.stageBg.colors,
          imageUrl: null,
          imageName: '',
          fit: 'cover',
        });
      } else if (design.stageBg.type === 'color' && design.stageBg.color) {
        setStageBg({
          id: `ai-color-${Date.now()}`,
          type: 'color',
          color: design.stageBg.color,
          colors: null,
          imageUrl: null,
          imageName: '',
          fit: 'cover',
        });
      }
    }

    // 2. Apply Frame Color, Filter, and Transform to Selected Strip
    if (selectedStrip) {
      const nextColor =
        design.frameColor?.bg && selectedStrip.kind === 'captured'
          ? {
            id: 'ai-custom',
            label: 'AI Custom',
            bg: design.frameColor.bg,
            text: design.frameColor.text || getContrastTextColor(design.frameColor.bg),
          }
          : selectedStrip.activeColor;

      const nextFilter = design.photoFilter || selectedStrip.activePhotoFilter || 'none';
      const transformPatch = design.stripTransform || {};

      const needsStripReRender =
        selectedStrip.kind === 'captured' &&
        (Boolean(design.frameColor?.bg) || Boolean(design.photoFilter));

      setStageStrips((prev) =>
        prev.map((s) =>
          s.id === selectedStrip.id
            ? {
              ...s,
              activeColor: nextColor,
              activePhotoFilter: nextFilter,
              x: transformPatch.x !== undefined ? transformPatch.x : s.x,
              y: transformPatch.y !== undefined ? transformPatch.y : s.y,
              scale: transformPatch.scale !== undefined ? transformPatch.scale : s.scale,
              rotation: transformPatch.rotation !== undefined ? transformPatch.rotation : s.rotation,
            }
            : s
        )
      );

      if (needsStripReRender) {
        await reRenderCapturedStrip(selectedStrip, nextColor, nextFilter);
      }
    }

    // 3. Apply Stickers (preset cat stickers + AI SVG custom stickers)
    const addedStickers = [];
    if (Array.isArray(design.stickers)) {
      for (const s of design.stickers) {
        const found = stickerLookup.get(s.stickerId);
        if (!found) continue;
        addedStickers.push({
          id: `stk-ai-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          src: found.src,
          x: s.x ?? 0,
          y: s.y ?? 0,
          size: 64,
          scale: s.scale ?? 1,
          rotation: s.rotation ?? 0,
        });
      }
    }

    if (Array.isArray(design.customStickers)) {
      for (const cs of design.customStickers) {
        if (!cs?.svg) continue;
        const svgUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(cs.svg)}`;
        addedStickers.push({
          id: `stk-aisvg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          src: svgUrl,
          x: cs.x ?? 0,
          y: cs.y ?? 0,
          size: 64,
          scale: cs.scale ?? 1,
          rotation: cs.rotation ?? 0,
        });
      }
    }

    if (design.clearStickers || addedStickers.length > 0) {
      setStageStickers((prev) =>
        design.clearStickers ? addedStickers : [...prev, ...addedStickers]
      );
      setSelectedStickerId(null);
    }
  };

  const handleSendAiPrompt = async (promptText) => {
    const trimmed = promptText.trim();
    if (!trimmed || isAiGenerating) return;

    // Reset quota automatically if 24h cooldown has elapsed
    let currentCount = aiPromptCount;
    try {
      const raw = localStorage.getItem(AI_QUOTA_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.resetAt && Date.now() >= parsed.resetAt) {
          localStorage.removeItem(AI_QUOTA_KEY);
          currentCount = 0;
          setAiPromptCount(0);
        }
      }
    } catch {}

    if (currentCount >= MAX_AI_PROMPTS) return;

    const nextCount = currentCount + 1;
    setAiPromptCount(nextCount);
    persistAiQuota(nextCount);

    const userMsg = {
      id: `ai-u-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };

    const historyForApi = aiMessages
      .filter((m) => !m.isError)
      .slice(-8)
      .map((m) => ({ role: m.role, content: m.content }));

    const snapshot = {
      stageBg: { ...stageBg },
      stageStickers: [...stageStickers],
      selectedStripState: selectedStrip
        ? {
          id: selectedStrip.id,
          activeColor: selectedStrip.activeColor,
          activePhotoFilter: selectedStrip.activePhotoFilter,
          x: selectedStrip.x,
          y: selectedStrip.y,
          scale: selectedStrip.scale,
          rotation: selectedStrip.rotation,
        }
        : null,
    };

    setAiMessages((prev) => [...prev, userMsg]);
    setIsAiGenerating(true);

    try {
      const { data } = await axiosInstance.post('/ai/design-photostrip', {
        prompt: trimmed,
        history: historyForApi,
        currentState: {
          stageBg: {
            type: stageBg.type,
            color: stageBg.color,
            colors: stageBg.colors,
          },
          selectedStrip: selectedStrip
            ? {
              kind: selectedStrip.kind,
              name: selectedStrip.name,
              activePhotoFilter: selectedStrip.activePhotoFilter,
              activeColor: selectedStrip.activeColor
                ? { bg: selectedStrip.activeColor.bg, text: selectedStrip.activeColor.text }
                : undefined,
              x: selectedStrip.x,
              y: selectedStrip.y,
              scale: selectedStrip.scale,
              rotation: selectedStrip.rotation,
            }
            : null,
          stickerCount: stageStickers.length,
        },
      });

      const design = data?.design || {};
      await applyAiDesign(design);

      setAiMessages((prev) => [
        ...prev,
        {
          id: `ai-a-${Date.now()}`,
          role: 'assistant',
          content: data?.reply || 'Design applied!',
          design,
          snapshot,
          undone: false,
        },
      ]);
      toast.success('AI design applied!');
    } catch (err) {
      if (err?.response?.status === 429) {
        setAiPromptCount(MAX_AI_PROMPTS);
        persistAiQuota(MAX_AI_PROMPTS);
      }
      const errMsg =
        err?.response?.data?.message || err?.message || 'Could not reach Gemini AI';
      setAiMessages((prev) => [
        ...prev,
        {
          id: `ai-err-${Date.now()}`,
          role: 'assistant',
          content: errMsg,
          isError: true,
        },
      ]);
      toast.error(errMsg);
    } finally {
      setIsAiGenerating(false);
    }
  };

  const handleUndoAiMessage = async (msgId) => {
    const target = aiMessages.find((m) => m.id === msgId);
    if (!target?.snapshot) return;
    const { stageBg: prevBg, stageStickers: prevStickers, selectedStripState } = target.snapshot;

    setStageBg(prevBg);
    setStageStickers(prevStickers);

    if (selectedStripState) {
      const stripObj = stageStrips.find((s) => s.id === selectedStripState.id);
      setStageStrips((prev) =>
        prev.map((s) =>
          s.id === selectedStripState.id
            ? {
              ...s,
              activeColor: selectedStripState.activeColor,
              activePhotoFilter: selectedStripState.activePhotoFilter,
              x: selectedStripState.x,
              y: selectedStripState.y,
              scale: selectedStripState.scale,
              rotation: selectedStripState.rotation,
            }
            : s
        )
      );
      if (stripObj && stripObj.kind === 'captured') {
        await reRenderCapturedStrip(
          stripObj,
          selectedStripState.activeColor,
          selectedStripState.activePhotoFilter
        );
      }
    }

    setAiMessages((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, undone: true } : m))
    );
    toast.success('Reverted AI design');
  };

  const handleReapplyAiDesign = async (design) => {
    await applyAiDesign(design);
    toast.success('Re-applied AI design!');
  };

  const handleClearAiChat = () => {
    setAiMessages([]);
  };

  const aiPanelContent = (
    <PhotoStripAiPanel
      darkMode={darkMode}
      messages={aiMessages}
      isGenerating={isAiGenerating}
      promptCount={aiPromptCount}
      maxPrompts={MAX_AI_PROMPTS}
      onSendPrompt={handleSendAiPrompt}
      onUndoMessage={handleUndoAiMessage}
      onReapplyDesign={handleReapplyAiDesign}
      onClearChat={handleClearAiChat}
    />
  );

  const centerColClass =
    aiPanelOpen && desktopPanelOpen
      ? 'lg:col-span-4'
      : aiPanelOpen
        ? 'lg:col-span-8'
        : desktopPanelOpen
          ? 'lg:col-span-5'
          : 'lg:col-span-12';

  const aiColClass = desktopPanelOpen ? 'lg:col-span-3' : 'lg:col-span-4';
  const customizeColClass = aiPanelOpen ? 'lg:col-span-5' : 'lg:col-span-7';

  const rightPanelContent = (
    <PhotoStripRightPanel
      darkMode={darkMode}
      stageStrips={stageStrips}
      selectedStrip={selectedStrip}
      onSelectStrip={setSelectedStripId}
      onBringStripForward={handleBringStripForward}
      onDeleteStrip={handleDeleteStrip}
      onTakeAnotherStrip={handleTakeAnotherStrip}
      onOpenTemplateModal={() => setIsTemplateModalOpen(true)}
      stripUploadInputRef={stripUploadInputRef}
      onUploadSavedStrip={handleUploadSavedStrip}
      photoFilters={PHOTO_FILTERS}
      onPhotoFilterChange={handlePhotoFilterChange}
      stageBgPresets={STAGE_BG_PRESETS}
      stageBg={stageBg}
      onStageBgChange={setStageBg}
      stageBgInputRef={stageBgInputRef}
      onSelectStagePreset={handleSelectStagePreset}
      onStageCustomColor={handleStageCustomColor}
      onStageBgUpload={handleStageBgUpload}
      onClearStageBgImage={handleClearStageBgImage}
      onUpdateSelectedStripPos={handleUpdateSelectedStripPos}
      colorOptions={colorOptions}
      onCustomFrameColor={handleCustomFrameColor}
      onColorChange={handleColorChange}
      onAddSticker={handleAddSticker}
      selectedSticker={selectedSticker}
      onUpdateSticker={handleUpdateSticker}
      onBringStickerForward={handleBringStickerForward}
      onDeleteSelected={handleDeleteSelected}
    />
  );

  return (
    <div className="flex-1 w-full max-w-[1440px] mx-auto px-4 py-3 md:px-6 md:py-4 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center lg:h-screen lg:overflow-hidden select-none">

      {/* Floating Fotobooth AI Trigger (Mobile always; Desktop when left AI panel is collapsed) */}
      <button
        type="button"
        onClick={() => setAiDrawerOpen(true)}
        className="lg:hidden fixed bottom-5 left-5 z-40 flex items-center gap-2 px-4 py-3 rounded-full font-black text-xs bg-gradient-to-r from-indigo-500 to-blue-600 hover:from-indigo-600 hover:to-blue-700 text-white shadow-2xl shadow-blue-500/40 transition-all cursor-pointer active:scale-95"
      >
        <Bot className="w-4 h-4" />
        <span>Fotobooth AI</span>
      </button>

      {!aiPanelOpen && (
        <button
          type="button"
          onClick={() => setAiPanelOpen(true)}
          className="hidden lg:flex fixed bottom-6 left-6 z-40 items-center gap-2 px-5 py-3 rounded-full font-black text-xs bg-gradient-to-r from-indigo-500 to-blue-600 hover:from-indigo-600 hover:to-blue-700 text-white shadow-2xl shadow-blue-500/40 transition-all hover:scale-105 cursor-pointer active:scale-95"
        >
          <Bot className="w-4 h-4" />
          <span>Fotobooth AI</span>
        </button>
      )}

      {/* Floating Customize Trigger (Mobile always when closed; Desktop when right panel is collapsed) */}
      <button
        type="button"
        onClick={() => setDrawerOpen(true)}
        className="lg:hidden fixed bottom-5 right-5 z-40 flex items-center gap-2 px-4 py-3 rounded-full font-black text-xs bg-gradient-to-r from-sky-400 to-blue-600 hover:from-sky-500 hover:to-blue-700 text-white shadow-2xl shadow-blue-500/40 transition-all cursor-pointer active:scale-95"
      >
        <SlidersHorizontal className="w-4 h-4" />
        <span>Customize</span>
      </button>

      {!desktopPanelOpen && (
        <button
          type="button"
          onClick={() => setDesktopPanelOpen(true)}
          className="hidden lg:flex fixed bottom-6 right-6 z-40 items-center gap-2 px-5 py-3 rounded-full font-black text-xs bg-gradient-to-r from-sky-400 to-blue-600 hover:from-sky-500 hover:to-blue-700 text-white shadow-2xl shadow-blue-500/40 transition-all hover:scale-105 cursor-pointer active:scale-95"
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>Customize</span>
        </button>
      )}

      {/* Mobile Drawer Backdrop + Slide-in Panel (preserved drawer effect on mobile) */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="lg:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
              onClick={() => setDrawerOpen(false)}
            />
            <motion.div
              key="drawer"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className={`lg:hidden fixed top-0 right-0 h-full w-[88vw] max-w-sm z-50 flex flex-col overflow-hidden shadow-2xl ${darkMode ? 'bg-[#121318] border-l border-zinc-800' : 'bg-white border-l border-zinc-200'
                }`}
            >
              <div
                className={`flex items-center justify-between px-4 py-3.5 border-b shrink-0 ${darkMode ? 'border-zinc-800' : 'border-zinc-200'
                  }`}
              >
                <span className="text-sm font-black text-blue-500 uppercase tracking-wider">Customize</span>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className={`p-1.5 rounded-full transition-colors cursor-pointer ${darkMode ? 'hover:bg-zinc-800 text-zinc-400' : 'hover:bg-zinc-100 text-zinc-600'
                    }`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden no-scrollbar p-4">
                {rightPanelContent}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Mobile Left AI Drawer Backdrop + Slide-in Panel */}
      <AnimatePresence>
        {aiDrawerOpen && (
          <>
            <motion.div
              key="ai-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="lg:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
              onClick={() => setAiDrawerOpen(false)}
            />
            <motion.div
              key="ai-drawer"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className={`lg:hidden fixed top-0 left-0 h-full w-[88vw] max-w-sm z-50 flex flex-col overflow-hidden shadow-2xl ${darkMode ? 'bg-[#121318] border-r border-zinc-800' : 'bg-white border-r border-zinc-200'
                }`}
            >
              <div
                className={`flex items-center justify-between px-4 py-3.5 border-b shrink-0 ${darkMode ? 'border-zinc-800' : 'border-zinc-200'
                  }`}
              >
                <span className="inline-flex items-center gap-1.5 text-sm font-black text-blue-500 uppercase tracking-wider">
                  <Bot className="w-4 h-4" />
                  <span>Fotobooth AI</span>
                </span>
                <button
                  type="button"
                  onClick={() => setAiDrawerOpen(false)}
                  className={`p-1.5 rounded-full transition-colors cursor-pointer ${darkMode ? 'hover:bg-zinc-800 text-zinc-400' : 'hover:bg-zinc-100 text-zinc-600'
                    }`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 min-h-0 overflow-hidden p-4">
                {aiPanelContent}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* DESKTOP LEFT PANEL: AI Assistant Chatbox */}
      <AnimatePresence>
        {aiPanelOpen && (
          <motion.div
            key="desktop-ai-panel"
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.22 }}
            className={`hidden lg:flex ${aiColClass} flex-col rounded-3xl border backdrop-blur-xl shadow-2xl overflow-hidden lg:h-[calc(100vh-2rem)] ${darkMode ? 'bg-[#121318]/90 border-zinc-800/80' : 'bg-white/90 border-zinc-200/80'
              }`}
          >
            <div
              className={`flex items-center justify-between px-5 py-3.5 border-b shrink-0 ${darkMode ? 'border-zinc-800/80' : 'border-zinc-200/80'
                }`}
            >
              <span className="inline-flex items-center gap-1.5 text-sm font-black text-blue-500 uppercase tracking-wider">
                <Bot className="w-4 h-4" />
                <span>Fotobooth AI</span>
              </span>
              <button
                type="button"
                onClick={() => setAiPanelOpen(false)}
                title="Collapse Fotobooth AI"
                className={`p-1.5 rounded-full transition-colors cursor-pointer ${darkMode ? 'hover:bg-zinc-800 text-zinc-400' : 'hover:bg-zinc-100 text-zinc-600'
                  }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-hidden p-4">
              {aiPanelContent}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CENTER STAGE PANEL: Main Photostrip & Stage Preview */}
      <PhotoStripLeftPanel
        darkMode={darkMode}
        isDesktopPanelOpen={desktopPanelOpen}
        centerColClass={centerColClass}
        stageWidth={STAGE_WIDTH}
        stageHeight={STAGE_HEIGHT}
        stageScale={stageScale}
        stageBg={stageBg}
        stageStrips={stageStrips}
        selectedStripId={selectedStripId}
        onSelectStrip={setSelectedStripId}
        isDraggingStrip={Boolean(stripGesture)}
        onStartStripDrag={startStripDrag}
        onStartStripTransform={startStripTransform}
        stageStickers={stageStickers}
        selectedStickerId={selectedStickerId}
        onSelectSticker={setSelectedStickerId}
        onStartStickerDrag={startStickerDrag}
        onStartStickerTransform={startStickerTransform}
        onDeleteSticker={handleDeleteSticker}
        downloadMenuOpen={downloadMenuOpen}
        onToggleDownloadMenu={() => setDownloadMenuOpen((prev) => !prev)}
        downloadMenuRef={downloadMenuRef}
        isExporting={isExporting}
        onDownloadWithBackground={handleDownloadWithBackground}
        onDownloadStripOnly={handleDownloadStripOnly}
        onOpenSaveModal={() => setIsSaveModalOpen(true)}
        onRetake={handleRetake}
      />

      {/* DESKTOP RIGHT PANEL: Customize panel */}
      <AnimatePresence>
        {desktopPanelOpen && (
          <motion.div
            key="desktop-right-panel"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ duration: 0.22 }}
            className={`hidden lg:flex ${customizeColClass} flex-col rounded-3xl border backdrop-blur-xl shadow-2xl overflow-hidden lg:max-h-[calc(100vh-2rem)] ${darkMode ? 'bg-[#121318]/90 border-zinc-800/80' : 'bg-white/90 border-zinc-200/80'
              }`}
          >
            <div
              className={`flex items-center justify-between px-5 py-3.5 border-b shrink-0 ${darkMode ? 'border-zinc-800/80' : 'border-zinc-200/80'
                }`}
            >
              <span className="text-sm font-black text-blue-500 uppercase tracking-wider">Customize</span>
              <button
                type="button"
                onClick={() => setDesktopPanelOpen(false)}
                title="Collapse customize panel"
                className={`p-1.5 rounded-full transition-colors cursor-pointer ${darkMode ? 'hover:bg-zinc-800 text-zinc-400' : 'hover:bg-zinc-100 text-zinc-600'
                  }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden no-scrollbar p-5">
              {rightPanelContent}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Inline Modal for Choosing / Swapping Another Photostrip Frame */}
      <StripTemplateModal
        isOpen={isTemplateModalOpen}
        onClose={() => setIsTemplateModalOpen(false)}
        darkMode={darkMode}
        canSwapSelected={selectedStrip?.kind === 'captured'}
        canReusePhotos={Boolean(reusablePhotos && reusablePhotos.length > 0)}
        onSwapSelectedTemplate={handleSwapSelectedTemplate}
        onAddNewStripWithPhotos={handleAddNewStripWithPhotos}
        onAddNewStripWithCamera={handleAddNewStripWithCamera}
      />

      {/* Save to Cloud Gallery Permission Modal */}
      <SaveToGalleryModal
        isOpen={isSaveModalOpen}
        onClose={() => setIsSaveModalOpen(false)}
        onConfirm={handleConfirmSaveToCloud}
        isSaving={isSavingToCloud}
        darkMode={darkMode}
      />

      {/* iOS Save-to-Photos Fallback Modal */}
      <AnimatePresence>
        {iosSavePreview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeIosSavePreview}
            className="fixed inset-0 z-[85] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-sm rounded-3xl border p-5 space-y-4 shadow-2xl ${darkMode
                  ? 'bg-[#121318] border-zinc-800 text-zinc-100'
                  : 'bg-white border-zinc-200 text-zinc-900'
                }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-extrabold tracking-tight">Save to Photos</h3>
                  <p className={`text-[11px] mt-0.5 ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                    Tap Save below or press and hold the image → Save to Photos.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeIosSavePreview}
                  aria-label="Close"
                  className={`p-1.5 rounded-full cursor-pointer ${darkMode ? 'hover:bg-zinc-800 text-zinc-400' : 'hover:bg-zinc-100 text-zinc-600'
                    }`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="rounded-2xl overflow-hidden bg-zinc-950/40 border border-zinc-800/40 flex items-center justify-center max-h-[55vh] p-2">
                <img
                  src={iosSavePreview.url}
                  alt="Photostrip preview"
                  className="max-h-[50vh] w-auto object-contain rounded-xl select-auto"
                />
              </div>

              <div className="flex flex-col gap-2">
                {typeof navigator !== 'undefined' && navigator.share && (
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        const file = new File([iosSavePreview.blob], iosSavePreview.filename, {
                          type: 'image/png',
                        });
                        await navigator.share({ files: [file], title: iosSavePreview.filename });
                        toast.success('Opened Share Sheet — tap "Save Image"!');
                        closeIosSavePreview();
                      } catch (err) {
                        if (err?.name !== 'AbortError') {
                          toast.error('Long-press the image above and tap "Save to Photos".');
                        }
                      }
                    }}
                    className="w-full py-3 rounded-full bg-gradient-to-r from-sky-400 to-blue-600 hover:from-sky-500 hover:to-blue-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25 cursor-pointer"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>Save / Share to Photos</span>
                  </button>
                )}

                <a
                  href={iosSavePreview.url}
                  download={iosSavePreview.filename}
                  className={`w-full py-2.5 rounded-full text-xs font-bold flex items-center justify-center gap-2 border transition-colors ${darkMode
                      ? 'border-zinc-800 text-zinc-300 hover:bg-zinc-900'
                      : 'border-zinc-200 text-zinc-700 hover:bg-zinc-50'
                    }`}
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Image</span>
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Anonymous Post-Download Feedback Modal (Rating + Message Only) */}
      <PostDownloadFeedbackModal
        isOpen={feedbackModalState.open}
        onClose={() => setFeedbackModalState((prev) => ({ ...prev, open: false }))}
        darkMode={darkMode}
        downloadType={feedbackModalState.downloadType}
      />
    </div>
  );
}
