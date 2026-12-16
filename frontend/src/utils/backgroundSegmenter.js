import { initImageSegmenter } from '../lib/mediapipe';

/**
 * BackgroundSegmentationEngine
 * Orchestrates real-time client-side human/background segmentation using Google MediaPipe Tasks Vision.
 * Handles confidence mask smoothing, GPU-accelerated canvas compositing, anti-flicker temporal filtering,
 * and seamless background replacement (blur, solid colors, transparent cutout, and image templates).
 */
export class BackgroundSegmentationEngine {
  constructor() {
    this.segmenter = null;
    this.isInitializing = false;
    this.initError = null;

    // Offscreen mask canvas (matches model output, typically 256x256)
    this.maskCanvas = null;
    this.maskCtx = null;
    this.maskImageData = null;
    this.maskWidth = 0;
    this.maskHeight = 0;

    // Temporal smoothing buffer for anti-flickering
    this.prevMaskData = null;

    // Offscreen person canvas (composited at native frame resolution)
    this.personCanvas = null;
    this.personCtx = null;

    // Concurrency and frame throttling
    this.isSegmenting = false;
    this.lastInferenceTime = 0;
    this.minInferenceInterval = 30; // ~30 FPS segmentation provides optimal smoothness and low GPU load

    // Image element cache for templates and uploads
    this.imageCache = new Map();
  }

  /**
   * Initializes the MediaPipe ImageSegmenter (reusing singleton)
   */
  async init() {
    if (this.segmenter) return this.segmenter;
    if (this.isInitializing) return null;

    this.isInitializing = true;
    try {
      this.segmenter = await initImageSegmenter();
      this.initError = null;
      return this.segmenter;
    } catch (err) {
      console.error('Failed to initialize MediaPipe ImageSegmenter:', err);
      this.initError = err.message || 'ImageSegmenter initialization failed';
      throw err;
    } finally {
      this.isInitializing = false;
    }
  }

  /**
   * Preloads and caches image elements for smooth real-time background rendering
   */
  preloadImage(url) {
    if (!url) return null;
    if (this.imageCache.has(url)) {
      return this.imageCache.get(url);
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = url;
    this.imageCache.set(url, img);
    return img;
  }

  /**
   * Checks whether a video or offscreen canvas source has valid decoded dimensions.
   */
  isSourceReady(source) {
    if (!source) return false;
    if ('readyState' in source) {
      return source.readyState >= 2 && source.videoWidth > 0 && source.videoHeight > 0;
    }
    return source.width > 0 && source.height > 0;
  }

  /**
   * Runs inference on the current video or canvas frame if ready and not throttled
   */
  runSegmentation(video, timestamp) {
    if (!this.segmenter || !this.isSourceReady(video) || this.isSegmenting) {
      return;
    }

    const now = timestamp || performance.now();
    if (now - this.lastInferenceTime < this.minInferenceInterval) {
      return;
    }

    this.isSegmenting = true;
    this.lastInferenceTime = now;

    try {
      this.segmenter.segmentForVideo(video, now, (result) => {
        if (!result) return;
        this.updateMaskFromResult(result);
      });
    } catch (err) {
      // Catch and skip transient frame drops
    } finally {
      this.isSegmenting = false;
    }
  }

  /**
   * Processes MediaPipe segmentation masks with temporal smoothing and anti-aliased edge feathering
   */
  updateMaskFromResult(result) {
    let maskFloat = null;
    let width = 256;
    let height = 256;

    if (result.confidenceMasks && result.confidenceMasks.length > 0) {
      // In selfie_segmenter: index 1 is person, index 0 is background (or index 0 if single mask)
      const maskObj =
        result.confidenceMasks.length > 1
          ? result.confidenceMasks[1]
          : result.confidenceMasks[0];
      width = maskObj.width;
      height = maskObj.height;
      maskFloat = maskObj.getAsFloat32Array();
    } else if (result.categoryMask) {
      const maskObj = result.categoryMask;
      width = maskObj.width;
      height = maskObj.height;
      const uint8 = maskObj.getAsUint8Array();
      maskFloat = new Float32Array(uint8.length);
      for (let i = 0; i < uint8.length; i++) {
        maskFloat[i] = uint8[i] > 0 ? 1.0 : 0.0;
      }
    }

    if (!maskFloat) return;

    // Allocate or re-use offscreen mask canvas
    if (!this.maskCanvas || this.maskWidth !== width || this.maskHeight !== height) {
      this.maskWidth = width;
      this.maskHeight = height;
      this.maskCanvas = document.createElement('canvas');
      this.maskCanvas.width = width;
      this.maskCanvas.height = height;
      this.maskCtx = this.maskCanvas.getContext('2d', { willReadFrequently: true });
      this.maskImageData = this.maskCtx.createImageData(width, height);
      this.prevMaskData = new Float32Array(width * height);
    }

    const imgData = this.maskImageData.data;
    const prev = this.prevMaskData;
    const totalPixels = width * height;

    // Anti-flicker EMA (Exponential Moving Average) smoothing + smoothstep edge feathering
    for (let i = 0; i < totalPixels; i++) {
      const raw = maskFloat[i];
      // Blend 20% previous with 80% current to stabilize edge noise and eliminate micro-flickering
      const smoothed = prev[i] * 0.2 + raw * 0.8;
      prev[i] = smoothed;

      // Hermite smoothstep between 0.32 and 0.68 for soft anti-aliased contours
      let alpha;
      if (smoothed <= 0.32) {
        alpha = 0;
      } else if (smoothed >= 0.68) {
        alpha = 255;
      } else {
        const t = (smoothed - 0.32) / 0.36;
        alpha = Math.round(t * t * (3 - 2 * t) * 255);
      }

      const offset = i * 4;
      imgData[offset] = 255;     // R
      imgData[offset + 1] = 255; // G
      imgData[offset + 2] = 255; // B
      imgData[offset + 3] = alpha; // Alpha (person silhouette)
    }

    this.maskCtx.putImageData(this.maskImageData, 0, 0);
  }

  /**
   * Composites the live background and masked person onto the target canvas
   */
  renderComposite({
    ctx,
    width,
    height,
    video,
    bgEffect,
    isCapture = false,
    darkMode = true
  }) {
    if (!ctx || !this.isSourceReady(video)) return;

    const isEffectActive = bgEffect && bgEffect.type && bgEffect.type !== 'none';

    // Direct path: If no background effect is enabled or mask not yet ready, draw raw video
    if (!isEffectActive || !this.maskCanvas) {
      ctx.drawImage(video, 0, 0, width, height);
      return;
    }

    // 1. Render Background Layer (Blur, Solid Color, Template, or Transparent Checkerboard)
    this.renderBackgroundLayer(ctx, width, height, video, bgEffect, isCapture, darkMode);

    // 2. Composite Masked Person on top
    this.renderPersonLayer(ctx, width, height, video);
  }

  renderBackgroundLayer(ctx, width, height, video, bgEffect, isCapture, darkMode) {
    const { type, blurAmount = 16, color = '#ffffff', imageUrl } = bgEffect;

    switch (type) {
      case 'blur': {
        ctx.save();
        ctx.filter = `blur(${Math.max(4, blurAmount)}px) brightness(0.97) saturate(1.04)`;
        // Slightly bleed canvas to avoid transparent edges caused by Gaussian blur
        const pad = Math.max(12, blurAmount * 1.5);
        ctx.drawImage(video, -pad, -pad, width + pad * 2, height + pad * 2);
        ctx.restore();
        break;
      }

      case 'color': {
        ctx.fillStyle = color || '#ffffff';
        ctx.fillRect(0, 0, width, height);
        break;
      }

      case 'transparent': {
        if (!isCapture) {
          // In live preview: render subtle checkerboard grid so user clearly sees transparency
          this.drawCheckerboard(ctx, width, height, darkMode);
        } else {
          // On capture: clean alpha transparency for PNG output
          ctx.clearRect(0, 0, width, height);
        }
        break;
      }

      case 'image': {
        let img = null;
        if (imageUrl) {
          img = this.preloadImage(imageUrl);
        }

        if (img && img.complete && img.naturalWidth > 0) {
          this.drawImageCover(ctx, img, width, height);
        } else {
          // Clean fallback while loading
          ctx.fillStyle = darkMode ? '#18181b' : '#f4f4f5';
          ctx.fillRect(0, 0, width, height);
        }
        break;
      }

      default: {
        ctx.drawImage(video, 0, 0, width, height);
        break;
      }
    }
  }

  renderPersonLayer(ctx, width, height, video) {
    if (!this.personCanvas || this.personCanvas.width !== width || this.personCanvas.height !== height) {
      this.personCanvas = document.createElement('canvas');
      this.personCanvas.width = width;
      this.personCanvas.height = height;
      this.personCtx = this.personCanvas.getContext('2d');
    }

    const pCtx = this.personCtx;
    pCtx.clearRect(0, 0, width, height);

    // Step A: Draw current live camera video
    pCtx.globalCompositeOperation = 'source-over';
    pCtx.drawImage(video, 0, 0, width, height);

    // Step B: Mask out background using destination-in
    // Hardware bilinear filtering smoothly scales 256x256 mask to canvas resolution
    pCtx.globalCompositeOperation = 'destination-in';
    pCtx.imageSmoothingEnabled = true;
    pCtx.imageSmoothingQuality = 'high';
    pCtx.drawImage(this.maskCanvas, 0, 0, width, height);

    // Step C: Draw masked person onto the destination canvas
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(this.personCanvas, 0, 0, width, height);
  }

  drawImageCover(ctx, img, width, height) {
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const canvasRatio = width / height;
    let sx, sy, sWidth, sHeight;

    if (imgRatio > canvasRatio) {
      sHeight = img.naturalHeight;
      sWidth = sHeight * canvasRatio;
      sx = (img.naturalWidth - sWidth) / 2;
      sy = 0;
    } else {
      sWidth = img.naturalWidth;
      sHeight = sWidth / canvasRatio;
      sx = 0;
      sy = (img.naturalHeight - sHeight) / 2;
    }

    ctx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, width, height);
  }

  drawCheckerboard(ctx, width, height, darkMode) {
    const size = 22;
    const color1 = darkMode ? '#18181b' : '#f4f4f5';
    const color2 = darkMode ? '#27272a' : '#e4e4e7';

    for (let y = 0; y < height; y += size) {
      for (let x = 0; x < width; x += size) {
        ctx.fillStyle = (x / size + y / size) % 2 === 0 ? color1 : color2;
        ctx.fillRect(x, y, size, size);
      }
    }
  }

  destroy() {
    this.segmenter = null;
    this.maskCanvas = null;
    this.maskCtx = null;
    this.personCanvas = null;
    this.personCtx = null;
    this.prevMaskData = null;
    this.imageCache.clear();
  }
}
