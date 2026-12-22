import React, { useRef, useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Smartphone,
  Monitor,
  MoreHorizontal,
  Smile,
  RefreshCw,
  AlertCircle,
  ArrowLeft,
  Sparkles,
  Layers,
  Wand2,
  X,
  Check,
  Camera,
  Upload
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useCamera } from '../hooks/useCamera';
import { useDuoConnection } from '../hooks/useDuoConnection';
import { usePhotoboothStore } from '../stores/usePhotoboothStore';
import { initFaceLandmarker } from '../lib/mediapipe';
import { drawArOverlay } from '../utils/arDrawing';
import { playCountdownBeep, playShutterSound } from '../utils/soundEffects';
import { BackgroundSegmentationEngine } from '../utils/backgroundSegmenter';
import BackgroundSelector from './BackgroundSelector';
import DuoConnectModal from './DuoConnectModal';

// Aesthetic filter presets matching the reference image's circular thumbnails
const FILTER_PRESETS = [
  {
    id: 'normal',
    label: 'Normal',
    css: 'none',
    thumb: 'bg-gradient-to-tr from-amber-900 via-stone-800 to-amber-700'
  },
  {
    id: 'monochrome',
    label: 'B&W Waves',
    css: 'grayscale(1) contrast(1.3)',
    thumb: 'bg-gradient-to-tr from-slate-950 via-slate-400 to-white'
  },
  {
    id: 'golden-bloom',
    label: 'Golden Bloom',
    css: 'brightness(1.12) contrast(1.05) sepia(0.28) saturate(1.35)',
    thumb: 'bg-gradient-to-tr from-amber-200 via-amber-400 to-yellow-600'
  },
  {
    id: 'film-noir',
    label: 'Film Noir',
    css: 'contrast(1.4) brightness(0.88) grayscale(0.8)',
    thumb: 'bg-gradient-to-tr from-black via-zinc-900 to-zinc-700'
  },
  {
    id: 'glamour',
    label: 'Glamour',
    css: 'brightness(1.08) contrast(1.1) saturate(1.25) hue-rotate(-5deg)',
    thumb: 'bg-gradient-to-tr from-rose-300 via-pink-400 to-rose-500'
  },
  {
    id: 'ethereal',
    label: 'Ethereal',
    css: 'brightness(1.18) contrast(0.95) saturate(0.9)',
    thumb: 'bg-gradient-to-tr from-slate-100 via-white to-pink-100 text-slate-800 font-serif italic text-[8px] flex items-center justify-center',
    thumbText: 'ethereal'
  },
  {
    id: 'vintage-lines',
    label: 'Film Grain',
    isNew: true,
    css: 'contrast(1.2) brightness(0.95) sepia(0.45)',
    thumb: 'bg-[repeating-linear-gradient(90deg,#292524,#292524_2px,#44403c_2px,#44403c_4px)]'
  },
  {
    id: 'cyber-neon',
    label: 'Cyber Neon',
    isNew: true,
    css: 'hue-rotate(180deg) saturate(1.6) contrast(1.2)',
    thumb: 'bg-[repeating-linear-gradient(180deg,#701a75,#701a75_2px,#06b6d4_2px,#06b6d4_4px)]'
  }
];

function drawVideoCover(ctx, video, dx, dy, dw, dh) {
  const vw = video.videoWidth || 1280;
  const vh = video.videoHeight || 720;
  const srcRatio = vw / vh;
  const dstRatio = dw / dh;
  let sx = 0;
  let sy = 0;
  let sw = vw;
  let sh = vh;
  if (srcRatio > dstRatio) {
    sw = vh * dstRatio;
    sx = (vw - sw) / 2;
  } else {
    sh = vw / dstRatio;
    sy = (vh - sh) / 2;
  }
  ctx.drawImage(video, sx, sy, sw, sh, dx, dy, dw, dh);
}

export default function CameraView({
  isDuoModalOpen = false,
  onCloseDuoModal = () => { },
  onDuoStateChange
}) {
  const {
    selectedTemplate,
    selectedLayout,
    countdownDuration,
    setCountdownDuration,
    activeFilter,
    setActiveFilter,
    arMode,
    setArMode,
    backgroundEffect,
    setBackgroundEffect,
    capturedPhotos,
    addCapturedPhoto,
    clearCapturedPhotos,
    stripCaptureMode,
    markPhotosReadyForCommit,
    cancelStripCaptureMode,
    setStep,
    darkMode
  } = usePhotoboothStore();

  const { videoRef, isReady: isCameraReady, error: cameraError, restartCamera } = useCamera();

  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const duoSourceCanvasRef = useRef(null);
  const animFrameIdRef = useRef(null);
  const bgEngineRef = useRef(null);
  const lastLandmarksRef = useRef(null);
  const startSessionRef = useRef(null);
  const uploadInputRef = useRef(null);
  const prevDuoStatusRef = useRef('idle');
  const onDuoStateChangeRef = useRef(onDuoStateChange);
  const onCloseDuoModalRef = useRef(onCloseDuoModal);
  onDuoStateChangeRef.current = onDuoStateChange;
  onCloseDuoModalRef.current = onCloseDuoModal;

  if (!bgEngineRef.current) {
    bgEngineRef.current = new BackgroundSegmentationEngine();
  }

  const [faceLandmarker, setFaceLandmarker] = useState(null);
  const [segmenterStatus, setSegmenterStatus] = useState('idle'); // 'idle' | 'loading' | 'ready' | 'error'
  const [segmenterError, setSegmenterError] = useState(null);
  const [activeEffectTab, setActiveEffectTab] = useState('filters'); // null | 'filters' | 'backgrounds'

  // States matching reference image UI
  const [isMirror, setIsMirror] = useState(true);
  const [isFlashOn, setIsFlashOn] = useState(true);
  const [cameraOrientation, setCameraOrientation] = useState('landscape'); // 'landscape' | 'portrait'
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  // Session Shooting states
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [currentShotIndex, setCurrentShotIndex] = useState(0);
  const [countdownDisplay, setCountdownDisplay] = useState(null);
  const [isFlashing, setIsFlashing] = useState(false);
  const [isUploadingPhotos, setIsUploadingPhotos] = useState(false);

  // Duo 2-user WebRTC + Socket.io connection
  const duo = useDuoConnection({
    videoRef,
    isCameraReady,
    onPartnerCountdown: () => {
      startSessionRef.current?.(false);
    }
  });

  // Notify parent BoothPage header button of Duo connection state and auto-close modal on connect
  useEffect(() => {
    onDuoStateChangeRef.current?.({ status: duo.status, roomCode: duo.roomCode });

    if (prevDuoStatusRef.current !== 'connected' && duo.status === 'connected') {
      toast.success('Partner connected! Duo camera is live.');
      if (isDuoModalOpen) {
        onCloseDuoModalRef.current?.();
      }
    }
    prevDuoStatusRef.current = duo.status;
  }, [duo.status, duo.roomCode, isDuoModalOpen]);

  // Attach partner stream onto hidden video element
  const [isRemoteReady, setIsRemoteReady] = useState(false);

  useEffect(() => {
    const el = remoteVideoRef.current;
    if (!el) return;
    if (duo.remoteStream) {
      el.srcObject = duo.remoteStream;
      el.onloadedmetadata = () => {
        el.play().catch(() => { });
        setIsRemoteReady(true);
      };
      el.play()
        .then(() => setIsRemoteReady(true))
        .catch(() => { });
    } else {
      el.srcObject = null;
      setIsRemoteReady(false);
    }
  }, [duo.remoteStream]);

  // Auto-join if ?duo=CODE query parameter is present once local camera check settles
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!isCameraReady && !cameraError) return;
    const params = new URLSearchParams(window.location.search);
    const code = params.get('duo');
    if (code && !duo.roomCode && duo.status === 'idle') {
      duo.joinRoom(code);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isCameraReady, cameraError]);

  // Total shots required based on selected template
  const totalShots = selectedTemplate?.shots || selectedLayout || 4;

  // Active filter CSS string
  const currentFilterConfig = FILTER_PRESETS.find((f) => f.id === activeFilter) || FILTER_PRESETS[0];

  // Initialize MediaPipe FaceLandmarker when AR is toggled
  useEffect(() => {
    let isCancelled = false;
    if (arMode !== 'none' && !faceLandmarker) {
      initFaceLandmarker()
        .then((fl) => {
          if (!isCancelled) setFaceLandmarker(fl);
        })
        .catch(console.warn);
    }
    return () => {
      isCancelled = true;
    };
  }, [arMode, faceLandmarker]);

  // Initialize MediaPipe ImageSegmenter when any background effect is activated
  useEffect(() => {
    let isCancelled = false;
    const isEffectActive = backgroundEffect && backgroundEffect.type && backgroundEffect.type !== 'none';

    if (isEffectActive && !bgEngineRef.current?.segmenter) {
      setSegmenterStatus('loading');
      setSegmenterError(null);

      bgEngineRef.current
        .init()
        .then(() => {
          if (!isCancelled) {
            setSegmenterStatus('ready');
          }
        })
        .catch((err) => {
          if (!isCancelled) {
            console.error('ImageSegmenter load error:', err);
            setSegmenterStatus('error');
            setSegmenterError(err.message || 'Failed to initialize AI vision segmenter');
          }
        });
    } else if (bgEngineRef.current?.segmenter) {
      setSegmenterStatus('ready');
    }

    return () => {
      isCancelled = true;
    };
  }, [backgroundEffect?.type]);

  // Clean up segmentation engine on unmount
  useEffect(() => {
    return () => {
      bgEngineRef.current?.destroy();
    };
  }, []);

  // Builds unified MediaPipe/canvas source (local, remote-only, or 50/50 split Duo canvas)
  const buildCompositeSource = useCallback((targetW, targetH) => {
    const video = videoRef.current;
    const remoteVideo = remoteVideoRef.current;
    const hasLocal = Boolean(video && video.readyState >= 2 && video.videoWidth > 2);
    const hasRemote = Boolean(
      duo.remoteStream && remoteVideo && remoteVideo.readyState >= 2 && remoteVideo.videoWidth > 2
    );

    if (!hasLocal && !hasRemote) {
      return { source: null, hasLocal: false, hasRemote: false };
    }

    if (hasLocal && hasRemote) {
      if (!duoSourceCanvasRef.current) {
        duoSourceCanvasRef.current = document.createElement('canvas');
      }
      const dCanvas = duoSourceCanvasRef.current;
      if (dCanvas.width !== targetW || dCanvas.height !== targetH) {
        dCanvas.width = targetW;
        dCanvas.height = targetH;
      }
      const dCtx = dCanvas.getContext('2d');
      const halfW = Math.floor(targetW / 2);
      drawVideoCover(dCtx, video, 0, 0, halfW, targetH);
      drawVideoCover(dCtx, remoteVideo, halfW, 0, targetW - halfW, targetH);
      return { source: dCanvas, hasLocal: true, hasRemote: true };
    }

    if (hasRemote) {
      if (!duoSourceCanvasRef.current) {
        duoSourceCanvasRef.current = document.createElement('canvas');
      }
      const dCanvas = duoSourceCanvasRef.current;
      if (dCanvas.width !== targetW || dCanvas.height !== targetH) {
        dCanvas.width = targetW;
        dCanvas.height = targetH;
      }
      drawVideoCover(dCanvas.getContext('2d'), remoteVideo, 0, 0, targetW, targetH);
      return { source: dCanvas, hasLocal: false, hasRemote: true };
    }

    return { source: video, hasLocal: true, hasRemote: false };
  }, [duo.remoteStream, videoRef]);

  // Real-time Canvas Rendering Loop (Local / Duo Split / Remote Partner + AI Background + AR Overlays)
  const renderFrame = useCallback(() => {
    const video = videoRef.current;
    const remoteVideo = remoteVideoRef.current;
    const canvas = canvasRef.current;
    const bgEngine = bgEngineRef.current;

    const hasLocalRaw = Boolean(video && video.readyState >= 2 && video.videoWidth > 2);
    const hasRemoteRaw = Boolean(
      duo.remoteStream && remoteVideo && remoteVideo.readyState >= 2 && remoteVideo.videoWidth > 2
    );

    if (canvas && (hasLocalRaw || hasRemoteRaw)) {
      const targetW = hasLocalRaw ? video.videoWidth || 1280 : remoteVideo.videoWidth || 1280;
      const targetH = hasLocalRaw ? video.videoHeight || 720 : remoteVideo.videoHeight || 720;
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const { source, hasLocal, hasRemote } = buildCompositeSource(targetW, targetH);
      const now = performance.now();

      if (source) {
        // 1. Run AI Segmentation on single or combined Duo frame
        if (backgroundEffect?.type !== 'none' && bgEngine?.segmenter) {
          bgEngine.runSegmentation(source, now);
        }

        // 2. Run Face Landmarker if AR mode is active (single local mode)
        if (hasLocal && !hasRemote && arMode !== 'none' && faceLandmarker) {
          try {
            const results = faceLandmarker.detectForVideo(source, now);
            if (results && results.faceLandmarks) {
              lastLandmarksRef.current = results.faceLandmarks;
            }
          } catch (e) {
            // Skip frame
          }
        }

        const ctx = canvas.getContext('2d');

        // 3. Composite Background + Person(s) onto display canvas
        if (bgEngine) {
          bgEngine.renderComposite({
            ctx,
            width: canvas.width,
            height: canvas.height,
            video: source,
            bgEffect: backgroundEffect,
            isCapture: false,
            darkMode
          });
        } else {
          ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
        }

        // Subtle Duo split-screen divider
        if (hasLocal && hasRemote) {
          const halfW = Math.floor(canvas.width / 2);
          ctx.fillStyle = 'rgba(255,255,255,0.22)';
          ctx.fillRect(halfW - 1, 0, 2, canvas.height);
        }

        // 4. Draw AR overlay on top of person's face if active
        if (hasLocal && !hasRemote && arMode !== 'none' && lastLandmarksRef.current) {
          drawArOverlay(ctx, lastLandmarksRef.current, arMode, canvas.width, canvas.height);
        }
      }
    }

    animFrameIdRef.current = requestAnimationFrame(renderFrame);
  }, [arMode, faceLandmarker, videoRef, backgroundEffect, darkMode, duo.remoteStream, buildCompositeSource]);

  useEffect(() => {
    if (isCameraReady || isRemoteReady) {
      animFrameIdRef.current = requestAnimationFrame(renderFrame);
    }
    return () => {
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
    };
  }, [isCameraReady, isRemoteReady, renderFrame]);

  // Capture single frame with full background effect, filter, AR overlays, and orientation crop
  const captureFrame = useCallback(() => {
    const video = videoRef.current;
    const remoteVideo = remoteVideoRef.current;
    const bgEngine = bgEngineRef.current;

    const hasLocalRaw = Boolean(video && video.readyState >= 2 && video.videoWidth > 2);
    const hasRemoteRaw = Boolean(
      duo.remoteStream && remoteVideo && remoteVideo.readyState >= 2 && remoteVideo.videoWidth > 2
    );
    if (!hasLocalRaw && !hasRemoteRaw) return null;

    const rawW = hasLocalRaw ? video.videoWidth || 1280 : remoteVideo.videoWidth || 1280;
    const rawH = hasLocalRaw ? video.videoHeight || 720 : remoteVideo.videoHeight || 720;

    const { source, hasLocal, hasRemote } = buildCompositeSource(rawW, rawH);
    if (!source) return null;

    const snapCanvas = document.createElement('canvas');
    snapCanvas.width = rawW;
    snapCanvas.height = rawH;
    const ctx = snapCanvas.getContext('2d');

    // Handle Mirroring
    if (isMirror) {
      ctx.translate(snapCanvas.width, 0);
      ctx.scale(-1, 1);
    }

    // Apply active filter to capture context
    if (currentFilterConfig.css && currentFilterConfig.css !== 'none') {
      ctx.filter = currentFilterConfig.css;
    }

    // Render composite frame at native resolution
    if (bgEngine) {
      bgEngine.renderComposite({
        ctx,
        width: snapCanvas.width,
        height: snapCanvas.height,
        video: source,
        bgEffect: backgroundEffect,
        isCapture: true,
        darkMode
      });
    } else {
      ctx.drawImage(source, 0, 0, snapCanvas.width, snapCanvas.height);
    }

    if (hasLocal && hasRemote) {
      const halfW = Math.floor(snapCanvas.width / 2);
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(halfW - 1, 0, 2, snapCanvas.height);
    }

    // Draw AR overlay if active
    if (hasLocal && !hasRemote && arMode !== 'none' && lastLandmarksRef.current) {
      drawArOverlay(ctx, lastLandmarksRef.current, arMode, snapCanvas.width, snapCanvas.height);
    }

    ctx.filter = 'none';

    // If Portrait orientation: center-crop snapCanvas to 3:4 aspect ratio matching the user's viewport framing
    if (cameraOrientation === 'portrait') {
      const targetRatio = 3 / 4;
      const srcRatio = rawW / rawH;
      let cropW = rawW;
      let cropH = rawH;
      let cropX = 0;
      let cropY = 0;

      if (srcRatio > targetRatio) {
        cropW = Math.round(rawH * targetRatio);
        cropX = Math.max(0, Math.round((rawW - cropW) / 2));
      } else if (srcRatio < targetRatio) {
        cropH = Math.round(rawW / targetRatio);
        cropY = Math.max(0, Math.round((rawH - cropH) / 2));
      }

      const croppedCanvas = document.createElement('canvas');
      croppedCanvas.width = cropW;
      croppedCanvas.height = cropH;
      const cropCtx = croppedCanvas.getContext('2d');
      cropCtx.drawImage(snapCanvas, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);

      return croppedCanvas.toDataURL('image/png', 0.95);
    }

    return snapCanvas.toDataURL('image/png', 0.95);
  }, [isMirror, currentFilterConfig, arMode, videoRef, backgroundEffect, darkMode, cameraOrientation, duo.remoteStream, buildCompositeSource]);

  // Start Multi-shot Session
  const handleStartSession = async (broadcastDuo = true) => {
    if (isSessionActive || (!isCameraReady && !isRemoteReady)) return;

    if (broadcastDuo && duo.status === 'connected') {
      duo.emitCountdown();
    }

    clearCapturedPhotos();
    setIsSessionActive(true);

    for (let shot = 0; shot < totalShots; shot++) {
      setCurrentShotIndex(shot + 1);

      // Countdown (3, 2, 1)
      for (let sec = countdownDuration; sec > 0; sec--) {
        setCountdownDisplay(sec);
        playCountdownBeep(false);
        await new Promise((r) => setTimeout(r, 1000));
      }

      // Shutter
      setCountdownDisplay('📸');
      playCountdownBeep(true);
      playShutterSound();

      if (isFlashOn) {
        setIsFlashing(true);
      }

      const photoData = captureFrame();
      if (photoData) {
        addCapturedPhoto(photoData);
      }

      setTimeout(() => setIsFlashing(false), 200);
      setCountdownDisplay(null);

      // Delay between shots
      if (shot < totalShots - 1) {
        await new Promise((r) => setTimeout(r, 1400));
      }
    }

    setIsSessionActive(false);
    setCurrentShotIndex(0);

    // Transition to photo strip editor
    markPhotosReadyForCommit();
    setTimeout(() => {
      setStep('editor');
    }, 600);
  };

  startSessionRef.current = handleStartSession;

  const processUploadedImageFile = useCallback((file, filterCss) => {
    return new Promise((resolve, reject) => {
      if (!file.type.startsWith('image/')) {
        reject(new Error(`"${file.name}" is not a supported image file`));
        return;
      }

      const reader = new FileReader();
      reader.onerror = () => reject(new Error(`Failed to read "${file.name}"`));
      reader.onload = () => {
        const rawUrl = reader.result;
        if (typeof rawUrl !== 'string') {
          reject(new Error(`Invalid image data for "${file.name}"`));
          return;
        }

        const img = new Image();
        img.onerror = () => resolve(rawUrl);
        img.onload = () => {
          const maxDim = 1400;
          const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
          const w = Math.max(1, Math.round((img.naturalWidth || 800) * scale));
          const h = Math.max(1, Math.round((img.naturalHeight || 600) * scale));

          const offscreen = document.createElement('canvas');
          offscreen.width = w;
          offscreen.height = h;
          const ctx = offscreen.getContext('2d');
          if (!ctx) {
            resolve(rawUrl);
            return;
          }
          ctx.filter = filterCss && filterCss !== 'none' ? filterCss : 'none';
          ctx.drawImage(img, 0, 0, w, h);
          ctx.filter = 'none';
          resolve(offscreen.toDataURL('image/png', 0.95));
        };
        img.src = rawUrl;
      };
      reader.readAsDataURL(file);
    });
  }, []);

  const handleUploadPictures = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0 || isSessionActive || isUploadingPhotos) return;

    const validFiles = files.filter((f) => f.type.startsWith('image/'));
    if (validFiles.length === 0) {
      toast.error('Please select valid image files (PNG, JPG, WebP)');
      return;
    }

    setIsUploadingPhotos(true);
    try {
      const shouldReset = capturedPhotos.length >= totalShots;
      if (shouldReset) {
        clearCapturedPhotos();
      }

      const startingCount = shouldReset ? 0 : capturedPhotos.length;
      const remainingSlots = Math.max(0, totalShots - startingCount);
      const filesToProcess = validFiles.slice(0, remainingSlots);

      let addedCount = 0;
      for (const file of filesToProcess) {
        const dataUrl = await processUploadedImageFile(file, currentFilterConfig.css);
        if (dataUrl) {
          addCapturedPhoto(dataUrl);
          addedCount += 1;
        }
      }

      const newTotal = startingCount + addedCount;
      if (newTotal >= totalShots) {
        toast.success(`Loaded ${newTotal}/${totalShots} photos! Opening editor...`);
        markPhotosReadyForCommit();
        setTimeout(() => {
          setStep('editor');
        }, 350);
      } else if (addedCount > 0) {
        toast.success(`Added photo (${newTotal}/${totalShots}). Upload ${totalShots - newTotal} more or click Edit Strip.`);
      }
    } catch (err) {
      toast.error(err.message || 'Failed to load uploaded image');
    } finally {
      setIsUploadingPhotos(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative min-h-[calc(100vh-100px)] flex flex-col lg:flex-row items-center lg:items-start justify-center gap-6 lg:gap-8 px-3 sm:px-6 py-4 sm:py-6 select-none max-w-7xl mx-auto w-full overflow-x-hidden"
    >

      {/* LEFT / CENTER: MAIN CAMERA STAGE & CONTROLS */}
      <div className={`flex flex-col items-center w-full transition-all duration-300 relative z-10 ${cameraOrientation === 'portrait' ? 'max-w-md sm:max-w-lg' : 'max-w-3xl'
        }`}>
        {/* Countdown Duration Picker, Upload Image & Left-Aligned Back to Stage */}
        <div
          className={`mb-3 w-full relative flex items-center flex-wrap gap-3 ${
            !isSessionActive && stripCaptureMode
              ? 'justify-between sm:justify-center'
              : 'justify-center'
          }`}
        >
          {!isSessionActive && stripCaptureMode && (
            <button
              type="button"
              onClick={cancelStripCaptureMode}
              className={`sm:absolute sm:left-0 inline-flex items-center gap-1 text-xs font-semibold transition-all pb-0.5 border-b cursor-pointer ${
                darkMode
                  ? 'text-zinc-300 hover:text-sky-400 border-zinc-500 hover:border-sky-400'
                  : 'text-zinc-700 hover:text-blue-600 border-zinc-400 hover:border-blue-500'
              }`}
            >
              ← Back to Stage
            </button>
          )}

          <div className="flex items-center justify-center flex-wrap gap-3">
            <div className="flex items-center gap-1.5">
              {[3, 5, 10].map((sec) => (
                <button
                  key={sec}
                  onClick={() => setCountdownDuration(sec)}
                  disabled={isSessionActive}
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${countdownDuration === sec
                      ? 'bg-gradient-to-r from-sky-400 to-blue-600 text-white shadow-sm shadow-blue-500/30'
                      : darkMode
                        ? 'text-zinc-400 hover:text-zinc-200'
                        : 'text-zinc-500 hover:text-zinc-800'
                    }`}
                >
                  {sec}s
                </button>
              ))}
            </div>

            <span
              className={`h-4 w-px ${darkMode ? 'bg-zinc-800' : 'bg-zinc-300'}`}
              aria-hidden="true"
            />

            <label
              className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-all pb-0.5 border-b ${
                isSessionActive || isUploadingPhotos
                  ? 'opacity-50 cursor-not-allowed border-transparent text-zinc-500'
                  : darkMode
                    ? 'cursor-pointer text-zinc-300 hover:text-sky-400 border-zinc-500 hover:border-sky-400'
                    : 'cursor-pointer text-zinc-700 hover:text-blue-600 border-zinc-400 hover:border-blue-500'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>
                {isUploadingPhotos
                  ? 'Uploading...'
                  : capturedPhotos.length > 0 && capturedPhotos.length < totalShots && !isSessionActive
                    ? `Upload Image (${capturedPhotos.length}/${totalShots})`
                    : 'Upload Image'}
              </span>
              <input
                ref={uploadInputRef}
                type="file"
                accept="image/*"
                multiple
                disabled={isSessionActive || isUploadingPhotos}
                onChange={handleUploadPictures}
                className="hidden"
              />
            </label>

            {!isSessionActive && capturedPhotos.length > 0 && capturedPhotos.length < totalShots && (
              <button
                type="button"
                onClick={() => {
                  markPhotosReadyForCommit();
                  setStep('editor');
                }}
                className="text-xs font-semibold text-blue-500 hover:text-blue-600 border-b-2 border-blue-500 pb-0.5 transition-all cursor-pointer"
              >
                Edit Strip ({capturedPhotos.length}/{totalShots})
              </button>
            )}
          </div>
        </div>

        {/* Large Rounded Camera Viewport */}
        <div className={`relative w-full ${cameraOrientation === 'portrait' ? 'aspect-[3/4]' : 'aspect-[16/10]'
          } bg-black rounded-3xl overflow-hidden shadow-2xl flex items-center justify-center transition-all duration-300`}>
          {/* Corner Orientation Toggle on Camera Viewport */}
          <button
            onClick={() => setCameraOrientation((prev) => (prev === 'landscape' ? 'portrait' : 'landscape'))}
            disabled={isSessionActive}
            className={`absolute bottom-3 right-3 z-30 p-2 rounded-xl backdrop-blur-md transition-all cursor-pointer hover:scale-110 active:scale-95 ${darkMode
                ? 'bg-black/50 border border-white/20 text-white/80 hover:text-white'
                : 'bg-white/50 border border-black/20 text-black/80 hover:text-black'
              }`}
            title={`Switch to ${cameraOrientation === 'landscape' ? 'Portrait 3:4' : 'Landscape 16:10'}`}
          >
            {cameraOrientation === 'landscape' ? (
              <Smartphone className="w-4 h-4" />
            ) : (
              <Monitor className="w-4 h-4" />
            )}
          </button>
          {/* Hidden MediaStream Video Sources (Local + Duo Partner) */}
          <video
            ref={videoRef}
            playsInline
            muted
            autoPlay
            className="hidden"
          />
          <video
            ref={remoteVideoRef}
            playsInline
            muted
            autoPlay
            className="hidden"
          />

          {/* Real-time HTML5 Composite Canvas */}
          <canvas
            ref={canvasRef}
            style={{ filter: currentFilterConfig.css }}
            className={`w-full h-full object-cover transition-transform duration-300 ${isMirror ? '-scale-x-100' : 'scale-x-100'
              }`}
          />

          {/* Flash Effect */}
          <AnimatePresence>
            {isFlashing && (
              <motion.div
                initial={{ opacity: 1 }}
                animate={{ opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="absolute inset-0 bg-white pointer-events-none z-50"
              />
            )}
          </AnimatePresence>

          {/* Countdown Display Overlay */}
          <AnimatePresence mode="wait">
            {typeof countdownDisplay === 'number' && (
              <motion.div
                key={countdownDisplay}
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 1.15, opacity: 0 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center"
              >
                <span className="text-7xl sm:text-8xl md:text-9xl font-black tabular-nums tracking-tight text-white drop-shadow-[0_6px_24px_rgba(0,0,0,0.65)] select-none">
                  {countdownDisplay}
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Camera Loading / Error (hidden while Duo partner feed is active) */}
          {!isCameraReady && !isRemoteReady && !cameraError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950/90 gap-3 z-20">
              <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
              <p className="text-sm font-medium text-zinc-200">Starting Camera...</p>
            </div>
          )}

          {cameraError && !isRemoteReady && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950/95 gap-3 p-6 text-center z-20">
              <AlertCircle className="w-10 h-10 text-rose-500" />
              <p className="text-sm font-medium text-rose-300 max-w-sm">{cameraError}</p>
              <button
                onClick={restartCamera}
                className="mt-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}

          {cameraError && isRemoteReady && (
            <button
              onClick={restartCamera}
              title={cameraError}
              className="absolute bottom-3 left-3 z-30 px-3 py-1 rounded-full bg-black/70 hover:bg-black/90 border border-rose-500/40 text-rose-300 text-[10px] font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Local Cam Busy · Retry</span>
            </button>
          )}
        </div>

        {/* START Button – gradient skyblue to blue with camera icon */}
        <div className="flex items-center justify-center mt-4 sm:mt-5 w-full">
          <button
            onClick={() => handleStartSession(true)}
            disabled={isSessionActive || (!isCameraReady && !isRemoteReady)}
            className={`px-7 sm:px-9 py-2.5 sm:py-3 rounded-full font-black text-xs sm:text-sm tracking-wider uppercase transition-all cursor-pointer flex items-center gap-2 ${isSessionActive || (!isCameraReady && !isRemoteReady)
                ? 'bg-gradient-to-r from-sky-400/50 to-blue-600/50 text-white/60 cursor-not-allowed'
                : 'bg-gradient-to-r from-sky-400 to-blue-600 hover:from-sky-500 hover:to-blue-700 text-white hover:scale-105 active:scale-95 shadow-[0_4px_16px_rgba(37,99,235,0.45)]'
              }`}
          >
            <Camera className="w-4 h-4" />
            {isSessionActive ? `Shooting ${currentShotIndex}/${totalShots}...` : 'START'}
          </button>
        </div>

        {/* Underline text links: AI Backgrounds & Color Filters */}
        <div className="flex items-center justify-center gap-5 mt-3">
          <button
            onClick={() => setActiveEffectTab(activeEffectTab === 'backgrounds' ? null : 'backgrounds')}
            className={`text-xs font-semibold transition-all cursor-pointer pb-0.5 ${activeEffectTab === 'backgrounds'
                ? 'text-blue-500 border-b-2 border-blue-500'
                : darkMode
                  ? 'text-zinc-400 hover:text-zinc-200 border-b border-transparent hover:border-zinc-400'
                  : 'text-zinc-500 hover:text-zinc-800 border-b border-transparent hover:border-zinc-500'
              }`}
          >
            AI Backgrounds
          </button>
          <button
            onClick={() => setActiveEffectTab(activeEffectTab === 'filters' ? null : 'filters')}
            className={`text-xs font-semibold transition-all cursor-pointer pb-0.5 ${activeEffectTab === 'filters'
                ? 'text-blue-500 border-b-2 border-blue-500'
                : darkMode
                  ? 'text-zinc-400 hover:text-zinc-200 border-b border-transparent hover:border-zinc-400'
                  : 'text-zinc-500 hover:text-zinc-800 border-b border-transparent hover:border-zinc-500'
              }`}
          >
            Color Filters
          </button>
        </div>

        {/* ACTIVE EFFECT CONTAINER – Color Filters open by default */}
        {activeEffectTab && (
          <div className="w-full mt-3 flex justify-center">
            {activeEffectTab === 'backgrounds' ? (
              /* AI BACKGROUND SELECTION PANEL */
              <BackgroundSelector
                backgroundEffect={backgroundEffect}
                onChange={setBackgroundEffect}
                darkMode={darkMode}
                isSegmenterReady={segmenterStatus === 'ready'}
                segmenterError={segmenterStatus === 'error' ? segmenterError : null}
              />
            ) : (
              /* CIRCULAR FILTERS BAR + AR PROPS */
              <div className="relative w-full flex flex-col items-center">
                <div className="relative max-w-full overflow-x-auto no-scrollbar py-2 px-1">
                  <div
                    className={`backdrop-blur-md rounded-full border shadow-lg px-4 py-2.5 flex items-center justify-center gap-3.5 transition-colors w-max mx-auto ${darkMode
                        ? 'bg-zinc-900/90 border-zinc-800 shadow-2xl'
                        : 'bg-white/95 border-zinc-200 shadow-md'
                      }`}
                  >
                    {FILTER_PRESETS.map((preset) => {
                      const isSelected = activeFilter === preset.id;

                      return (
                        <div key={preset.id} className="relative flex flex-col items-center">
                          <button
                            onClick={() => setActiveFilter(preset.id)}
                            aria-label={preset.label}
                            className={`w-10 h-10 md:w-11 md:h-11 rounded-full transition-transform cursor-pointer relative overflow-hidden shadow-inner ${preset.thumb
                              } ${isSelected
                                ? 'ring-2 ring-blue-500 scale-110 shadow-md border-2 border-white'
                                : 'opacity-90 hover:opacity-100 hover:scale-105'
                              }`}
                          >
                            {preset.thumbText && (
                              <span className="text-[7px] font-black tracking-tight">{preset.thumbText}</span>
                            )}
                          </button>
                        </div>
                      );
                    })}

                    {/* Extra Options Button for AR Props */}
                    <button
                      onClick={() => setShowMoreMenu(!showMoreMenu)}
                      aria-label="More options"
                      className={`w-10 h-10 md:w-11 md:h-11 rounded-full bg-gradient-to-r from-sky-400 to-blue-600 hover:from-sky-500 hover:to-blue-700 text-white flex items-center justify-center shadow-md shadow-blue-500/30 transition-transform cursor-pointer shrink-0 ${showMoreMenu ? 'scale-110 ring-2 ring-sky-300' : 'hover:scale-105'
                        }`}
                    >
                      <MoreHorizontal className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* More Menu Dropdown (AR Face Props) - Rendered outside overflow container with backdrop */}
                <AnimatePresence>
                  {showMoreMenu && (
                    <>
                      {/* Click-outside backdrop */}
                      <div
                        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs"
                        onClick={() => setShowMoreMenu(false)}
                      />
                      <motion.div
                        initial={{ opacity: 0, y: 15, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 15, scale: 0.95 }}
                        className={`fixed left-1/2 bottom-20 -translate-x-1/2 sm:absolute sm:bottom-16 sm:right-2 sm:left-auto sm:translate-x-0 z-50 rounded-2xl shadow-2xl border p-3.5 min-w-[260px] max-w-[92vw] space-y-2.5 ${darkMode
                            ? 'bg-zinc-900 border-zinc-700 text-zinc-100 shadow-black/80'
                            : 'bg-white border-zinc-200 text-zinc-800 shadow-xl'
                          }`}
                      >
                        <div className="flex items-center justify-between px-1">
                          <div className="flex items-center gap-1.5 text-xs font-black text-blue-500 uppercase tracking-wider">
                            <Smile className="w-3.5 h-3.5" />
                            <span>AR Props</span>
                          </div>
                          <button
                            onClick={() => setShowMoreMenu(false)}
                            className="p-1 rounded-full hover:bg-zinc-800/20 text-zinc-400 hover:text-zinc-600 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          {[
                            { id: 'none', label: 'None' },
                            { id: 'glasses', label: '🕶️ Shades' },
                            { id: 'ears', label: '🐰 Ears' },
                            { id: 'mustache', label: '🥸 Stache' },
                            { id: 'party-hat', label: '🎉 Hat' },
                            { id: 'mesh', label: '✨ Mesh' }
                          ].map((prop) => (
                            <button
                              key={prop.id}
                              onClick={() => {
                                setArMode(prop.id);
                                setShowMoreMenu(false);
                              }}
                              className={`px-3 py-2 rounded-xl font-bold transition-all text-left flex items-center justify-between border cursor-pointer ${arMode === prop.id
                                  ? 'bg-blue-500 text-white border-blue-600 shadow-sm'
                                  : darkMode
                                    ? 'hover:bg-zinc-800 text-zinc-300 border-zinc-800 bg-zinc-950/60'
                                    : 'hover:bg-zinc-100 text-zinc-700 border-zinc-200 bg-zinc-50'
                                }`}
                            >
                              <span>{prop.label}</span>
                              {arMode === prop.id && <Check className="w-3.5 h-3.5" />}
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>
        )}
      </div>

      {/* RIGHT SIDE: CLEAN LIVE PHOTO STRIP PREVIEW (Desktop only, top-aligned, no container chrome) */}
      {(() => {
        const canOpenEditorFromStrip =
          !isSessionActive && countdownDisplay === null && capturedPhotos.length > 0;
        return (
          <div
            onClick={() => {
              if (canOpenEditorFromStrip) {
                setStep('editor');
              }
            }}
            aria-disabled={!canOpenEditorFromStrip}
            className={`hidden lg:flex flex-col items-center lg:self-start shrink-0 transition-transform relative z-10 ${
              canOpenEditorFromStrip
                ? 'cursor-pointer hover:scale-105'
                : 'pointer-events-none cursor-default'
            }`}
            title={canOpenEditorFromStrip ? 'Click to return to photostrip editor' : ''}
          >
        {/* Strip or Grid Mockup Container */}
        {(() => {
          const isTwinStrip = Boolean(selectedTemplate?.isTwinStrip || selectedTemplate?.layoutType === 'twin-strip-4');
          const frameW = selectedTemplate?.customFrameWidth || (isTwinStrip ? 360 : selectedTemplate?.isGrid ? 300 : 220);
          const frameH = selectedTemplate?.customFrameHeight || (isTwinStrip ? 480 : selectedTemplate?.isGrid ? 380 : totalShots === 2 ? 400 : totalShots === 3 ? 480 : 560);
          const previewW = isTwinStrip ? 196 : selectedTemplate?.isGrid ? 210 : 148;
          const scaleRatio = previewW / frameW;

          const stickersList = Array.isArray(selectedTemplate?.selectedStickers)
            ? selectedTemplate.selectedStickers
            : [];

          return isTwinStrip ? (
            <div
              className="relative overflow-hidden transition-all select-none shadow-xl"
              style={{
                width: `${previewW}px`,
                aspectRatio: `${frameW} / ${frameH}`,
                backgroundColor: selectedTemplate?.frameBg || '#6d1114',
                borderRadius: selectedTemplate?.cornerRadius != null ? `${Math.max(8, Math.round(selectedTemplate.cornerRadius * scaleRatio))}px` : '12px',
              }}
            >
              {selectedTemplate?.customBgImage && (
                <img
                  src={selectedTemplate.customBgImage}
                  alt="Twin Ticket Frame"
                  className="absolute inset-0 w-full h-full object-fill pointer-events-none select-none z-0"
                />
              )}

              {[7.7778, 55.0].map((leftPct, colIdx) => (
                <div
                  key={colIdx}
                  className="absolute flex flex-col z-10 pointer-events-none"
                  style={{
                    left: `${leftPct}%`,
                    top: '11.4583%',
                    width: '37.2222%',
                    height: '71.6667%',
                    gap: '1.16%',
                  }}
                >
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div
                      key={i}
                      className={`flex-1 min-h-0 overflow-hidden relative border transition-all flex items-center justify-center ${
                        capturedPhotos[i]
                          ? 'border-transparent'
                          : i === currentShotIndex - 1
                            ? 'border-blue-500 bg-blue-500/25 animate-pulse'
                            : 'border-white/20 bg-black/25'
                      }`}
                      style={{
                        borderRadius: `${Math.max(3, Math.round((selectedTemplate?.photoRadius ?? 7) * scaleRatio))}px`,
                      }}
                    >
                      {capturedPhotos[i] ? (
                        <img src={capturedPhotos[i]} alt={`Shot ${i + 1}`} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-[8px] font-black text-white/90 drop-shadow-sm">{i + 1}</span>
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ) : selectedTemplate?.isGrid ? (
            <div
              className="flex flex-col justify-between relative overflow-hidden transition-all select-none"
              style={{
                width: `${previewW}px`,
                aspectRatio: `${frameW} / ${frameH}`,
                backgroundColor: selectedTemplate?.frameBg || (darkMode ? '#18181b' : '#ffffff'),
                borderRadius: selectedTemplate?.cornerRadius != null ? `${Math.max(6, Math.round(selectedTemplate.cornerRadius * scaleRatio))}px` : '16px',
                padding: selectedTemplate?.slotPadding != null ? `${Math.max(6, Math.round(selectedTemplate.slotPadding * scaleRatio))}px` : '10px',
                background: selectedTemplate?.customBgImage
                  ? undefined
                  : selectedTemplate?.isStriped || selectedTemplate?.id === 'photobooth-io-grid'
                    ? 'repeating-linear-gradient(90deg, #fce7f3, #fce7f3 6px, #ffffff 6px, #ffffff 12px)'
                    : darkMode
                      ? 'repeating-linear-gradient(90deg, #18181b, #18181b 6px, #27272a 6px, #27272a 12px)'
                      : 'repeating-linear-gradient(90deg, #f4f4f5, #f4f4f5 6px, #ffffff 6px, #ffffff 12px)'
              }}
            >
              {/* Custom Background Image if present */}
              {selectedTemplate?.customBgImage && (
                <div className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0">
                  <img
                    src={selectedTemplate.customBgImage}
                    alt="Custom Frame Background"
                    className="w-full h-full select-none"
                    style={{
                      objectFit: selectedTemplate.bgFitMode === 'stretch' ? 'fill' : selectedTemplate.bgFitMode === 'contain' ? 'contain' : 'cover',
                      opacity: (selectedTemplate.bgOpacity ?? 100) / 100,
                      transform:
                        selectedTemplate.bgTab === 'upload' &&
                          (selectedTemplate.bgScale !== 1 || selectedTemplate.bgPosX !== 0 || selectedTemplate.bgPosY !== 0 || selectedTemplate.bgRotation !== 0)
                          ? `translate(${selectedTemplate.bgPosX * scaleRatio}px, ${selectedTemplate.bgPosY * scaleRatio}px) scale(${selectedTemplate.bgScale}) rotate(${selectedTemplate.bgRotation}deg)`
                          : undefined,
                      transformOrigin: 'center center',
                    }}
                  />
                </div>
              )}

              {/* Header Text if present */}
              {selectedTemplate?.headerText && (
                <div className="text-center pb-1 relative z-10 pointer-events-none">
                  <span
                    className="text-[8px] font-bold tracking-widest uppercase block truncate font-mono"
                    style={{ color: selectedTemplate.textColor || (darkMode ? '#ffffff' : '#18181b') }}
                  >
                    {selectedTemplate.headerText}
                  </span>
                </div>
              )}

              <div
                className="grid grid-cols-2 flex-1 min-h-0 relative z-10 pointer-events-none"
                style={{ gap: `${Math.max(3, Math.round((selectedTemplate?.slotGap ?? 8) * scaleRatio))}px` }}
              >
                {Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className={`overflow-hidden relative border transition-all flex items-center justify-center ${capturedPhotos[i]
                        ? 'border-transparent shadow'
                        : i === currentShotIndex - 1
                          ? 'border-blue-500 bg-blue-500/20 animate-pulse'
                          : selectedTemplate?.customBgImage
                            ? 'border-dashed border-white/50 bg-black/20 backdrop-blur-[1px]'
                            : darkMode
                              ? 'border-zinc-700 bg-zinc-800'
                              : 'border-zinc-300 bg-white'
                      }`}
                    style={{
                      borderRadius: `${Math.max(3, Math.round((selectedTemplate?.photoRadius ?? 6) * scaleRatio))}px`,
                    }}
                  >
                    {capturedPhotos[i] ? (
                      <img src={capturedPhotos[i]} alt={`Shot ${i + 1}`} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-[10px] font-black text-white/90 drop-shadow-sm">{i + 1}</span>
                    )}
                  </div>
                ))}
              </div>

              <div className="py-1 text-center relative z-10 pointer-events-none min-h-[16px]">
                {selectedTemplate?.footerText && (
                  <span
                    className="text-[8px] font-black tracking-widest uppercase block truncate"
                    style={{
                      color: selectedTemplate?.textColor || (selectedTemplate?.frameBg === '#ffffff' ? '#18181b' : '#ffffff')
                    }}
                  >
                    {selectedTemplate.footerText}
                  </span>
                )}
              </div>

              {/* Foreground Overlay Image (e.g., lyrics/doodles overlapping photo slots) */}
              {selectedTemplate?.customOverlayImage && (
                <img
                  src={selectedTemplate.customOverlayImage}
                  alt="Frame Overlay"
                  className="absolute inset-0 w-full h-full object-fill pointer-events-none select-none z-20"
                />
              )}

              {/* Freely Placed Frame Stickers Overlay - z-30 ON TOP */}
              {stickersList.length > 0 && (
                <div className="absolute inset-0 pointer-events-none z-30 overflow-hidden">
                  {stickersList.map((stk, idx) => {
                    const isObj = typeof stk === 'object' && stk !== null;
                    const src = isObj ? stk.src : stk;
                    const x = isObj && typeof stk.x === 'number' ? stk.x : 50;
                    const y = isObj && typeof stk.y === 'number' ? stk.y : 8;
                    const isImg = typeof src === 'string' && (src.startsWith('/') || src.includes('.'));
                    const scale = isObj && typeof stk.scale === 'number' ? stk.scale : 1;
                    const pixelSize = Math.max(16, Math.round(36 * scale * scaleRatio));

                    return isImg ? (
                      <img
                        key={idx}
                        src={src}
                        alt="sticker"
                        className="absolute object-contain drop-shadow-md shrink-0"
                        style={{
                          left: `${x}%`,
                          top: `${y}%`,
                          width: `${pixelSize}px`,
                          height: `${pixelSize}px`,
                          minWidth: `${pixelSize}px`,
                          minHeight: `${pixelSize}px`,
                          maxWidth: 'none',
                          maxHeight: 'none',
                          transform: 'translate(-50%, -50%)',
                        }}
                      />
                    ) : (
                      <span
                        key={idx}
                        className="absolute text-xs select-none"
                        style={{ left: `${x}%`, top: `${y}%`, transform: 'translate(-50%, -50%)' }}
                      >
                        {src}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            (() => {
              const sidePad = selectedTemplate?.slotPadding != null ? Math.max(4, Math.round(selectedTemplate.slotPadding * scaleRatio)) : 8;
              const topPad = selectedTemplate?.slotTopOffset != null ? Math.round(selectedTemplate.slotTopOffset * scaleRatio) : sidePad;
              const bottomPad = selectedTemplate?.slotBottomOffset != null ? Math.round(selectedTemplate.slotBottomOffset * scaleRatio) : sidePad;
              const hasCustomOffsets = selectedTemplate?.slotTopOffset != null || selectedTemplate?.slotBottomOffset != null;

              return (
            <div
              className={`flex flex-col justify-between relative overflow-hidden transition-all select-none ${
                selectedTemplate?.frameBg === 'transparent' ? 'drop-shadow-xl' : ''
              }`}
              style={{
                width: `${previewW}px`,
                aspectRatio: `${frameW} / ${frameH}`,
                backgroundColor: selectedTemplate?.frameBg || (darkMode ? '#18181b' : '#ffffff'),
                borderRadius: selectedTemplate?.cornerRadius != null ? `${Math.max(0, Math.round(selectedTemplate.cornerRadius * scaleRatio))}px` : '12px',
                padding: hasCustomOffsets
                  ? `${topPad}px ${sidePad}px ${bottomPad}px ${sidePad}px`
                  : `${sidePad}px`,
                background: selectedTemplate?.customBgImage
                  ? undefined
                  : selectedTemplate?.isStriped
                    ? 'repeating-linear-gradient(90deg, #fce7f3, #fce7f3 6px, #ffffff 6px, #ffffff 12px)'
                    : undefined
              }}
            >
              {/* Custom Background Image if present */}
              {selectedTemplate?.customBgImage && (
                <div className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0">
                  <img
                    src={selectedTemplate.customBgImage}
                    alt="Custom Frame Background"
                    className="w-full h-full select-none"
                    style={{
                      objectFit: selectedTemplate.bgFitMode === 'stretch' ? 'fill' : selectedTemplate.bgFitMode === 'contain' ? 'contain' : 'cover',
                      opacity: (selectedTemplate.bgOpacity ?? 100) / 100,
                      transform:
                        selectedTemplate.bgTab === 'upload' &&
                          (selectedTemplate.bgScale !== 1 || selectedTemplate.bgPosX !== 0 || selectedTemplate.bgPosY !== 0 || selectedTemplate.bgRotation !== 0)
                          ? `translate(${selectedTemplate.bgPosX * scaleRatio}px, ${selectedTemplate.bgPosY * scaleRatio}px) scale(${selectedTemplate.bgScale}) rotate(${selectedTemplate.bgRotation}deg)`
                          : undefined,
                      transformOrigin: 'center center',
                    }}
                  />
                </div>
              )}

              {/* Custom Frame Header Text if explicitly configured */}
              {selectedTemplate?.headerText && (
                <div className="text-center py-0.5 relative z-10 pointer-events-none">
                  <span
                    className="text-[7px] font-bold tracking-widest uppercase block truncate font-mono"
                    style={{ color: selectedTemplate.textColor || (darkMode ? '#ffffff' : '#18181b') }}
                  >
                    {selectedTemplate.headerText}
                  </span>
                </div>
              )}

              {/* Photo Slots Container */}
              <div
                className="flex flex-col flex-1 min-h-0 justify-between relative z-10"
                style={{ gap: `${Math.max(2, Math.round((selectedTemplate?.slotGap ?? 10) * scaleRatio))}px` }}
              >
                {Array.from({ length: totalShots }).map((_, i) => (
                  <div
                    key={i}
                    className={`${selectedTemplate?.slotFitMode === 'fill' ? 'flex-1 min-h-0 w-full' : 'aspect-[4/3]'
                      } overflow-hidden relative border transition-all flex items-center justify-center`}
                    style={{
                      borderRadius: `${Math.max(4, Math.round((selectedTemplate?.photoRadius ?? 8) * scaleRatio))}px`,
                      backgroundColor: capturedPhotos[i]
                        ? 'transparent'
                        : selectedTemplate?.customBgImage
                          ? 'rgba(0,0,0,0.22)'
                          : darkMode
                            ? '#27272a'
                            : '#f4f4f5',
                      borderColor: capturedPhotos[i]
                        ? 'transparent'
                        : i === currentShotIndex - 1
                          ? '#2563eb'
                          : selectedTemplate?.customBgImage
                            ? 'rgba(255,255,255,0.25)'
                            : darkMode
                              ? '#3f3f46'
                              : '#e4e4e7',
                    }}
                  >
                    {capturedPhotos[i] ? (
                      <img
                        src={capturedPhotos[i]}
                        alt={`Shot ${i + 1}`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-[10px] font-black text-white/90 drop-shadow-sm">{i + 1}</span>
                    )}
                  </div>
                ))}
              </div>

              {selectedTemplate?.slotBottomOffset == null && (
                <div className="py-1 text-center relative z-10 pointer-events-none min-h-[14px]">
                  {selectedTemplate?.footerText && (
                    <span
                      className="text-[7px] font-black tracking-widest uppercase font-mono block opacity-90 truncate"
                      style={{
                        color: selectedTemplate?.textColor || (selectedTemplate?.frameBg === '#ffffff' ? '#18181b' : '#ffffff')
                      }}
                    >
                      {selectedTemplate.footerText}
                    </span>
                  )}
                </div>
              )}

              {/* Foreground Overlay Image (e.g., lyrics/doodles overlapping photo slots) */}
              {selectedTemplate?.customOverlayImage && (
                <img
                  src={selectedTemplate.customOverlayImage}
                  alt="Frame Overlay"
                  className="absolute inset-0 w-full h-full object-fill pointer-events-none select-none z-20"
                />
              )}

              {/* Freely Placed Frame Stickers Overlay - z-30 ON TOP */}
              {stickersList.length > 0 && (
                <div className="absolute inset-0 pointer-events-none z-30 overflow-hidden">
                  {stickersList.map((stk, idx) => {
                    const isObj = typeof stk === 'object' && stk !== null;
                    const src = isObj ? stk.src : stk;
                    const x = isObj && typeof stk.x === 'number' ? stk.x : 50;
                    const y = isObj && typeof stk.y === 'number' ? stk.y : 8;
                    const isImg = typeof src === 'string' && (src.startsWith('/') || src.includes('.'));
                    const scale = isObj && typeof stk.scale === 'number' ? stk.scale : 1;
                    const pixelSize = Math.max(16, Math.round(36 * scale * scaleRatio));

                    return isImg ? (
                      <img
                        key={idx}
                        src={src}
                        alt="sticker"
                        className="absolute object-contain drop-shadow-md shrink-0"
                        style={{
                          left: `${x}%`,
                          top: `${y}%`,
                          width: `${pixelSize}px`,
                          height: `${pixelSize}px`,
                          minWidth: `${pixelSize}px`,
                          minHeight: `${pixelSize}px`,
                          maxWidth: 'none',
                          maxHeight: 'none',
                          transform: 'translate(-50%, -50%)',
                        }}
                      />
                    ) : (
                      <span
                        key={idx}
                        className="absolute text-[10px] select-none"
                        style={{ left: `${x}%`, top: `${y}%`, transform: 'translate(-50%, -50%)' }}
                      >
                        {src}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
              );
            })()
          );
        })()}
          </div>
        );
      })()}

      <DuoConnectModal
        isOpen={isDuoModalOpen}
        onClose={onCloseDuoModal}
        status={duo.status}
        roomCode={duo.roomCode}
        error={duo.error}
        onCreateRoom={duo.createRoom}
        onJoinRoom={duo.joinRoom}
        onLeaveRoom={duo.leaveRoom}
        darkMode={darkMode}
      />
    </div>
  );
}
