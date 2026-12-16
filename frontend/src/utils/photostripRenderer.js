import * as fabric from 'fabric';

export const STAGE_WIDTH = 360;
export const STAGE_HEIGHT = 640;

export const FRAME_COLORS = [
  { id: 'white', label: 'White', bg: '#ffffff', text: '#09090b' },
  { id: 'black', label: 'Black', bg: '#09090b', text: '#ffffff' },
  { id: 'slate', label: 'Slate', bg: '#1e293b', text: '#ffffff' },
  { id: 'pink', label: 'Blush', bg: '#fce7f3', text: '#be185d' },
  { id: 'orange', label: 'Orange', bg: '#ea580c', text: '#ffffff' },
  { id: 'crimson', label: 'Crimson', bg: '#7f1d1d', text: '#ffffff' }
];

export const STAGE_BG_PRESETS = [
  { id: 'default-clean', label: 'Default', type: 'color', color: '#ffffff', darkColor: '#14161e' },
  { id: 'pure-white', label: 'White', type: 'color', color: '#ffffff' },
  { id: 'midnight', label: 'Black', type: 'color', color: '#09090b' },
  { id: 'sky-blue', label: 'Sky Blue', type: 'gradient', colors: ['#38bdf8', '#2563eb'] },
  { id: 'soft-sky', label: 'Ice Blue', type: 'gradient', colors: ['#e0f2fe', '#bfdbfe'] },
  { id: 'blush-pink', label: 'Blush', type: 'gradient', colors: ['#fdf2f8', '#fbcfe8'] },
  { id: 'warm-cream', label: 'Cream', type: 'color', color: '#fef3c7' },
  { id: 'crimson-velvet', label: 'Burgundy', type: 'color', color: '#4c0519' }
];

export const PHOTO_FILTERS = [
  { id: 'none', label: 'Original', css: 'none', swatch: 'from-zinc-200 to-zinc-400' },
  { id: 'bw', label: 'B&W', css: 'grayscale(1) contrast(1.25)', swatch: 'from-zinc-900 via-zinc-500 to-white' },
  { id: 'warm', label: 'Golden', css: 'brightness(1.08) sepia(0.28) saturate(1.3)', swatch: 'from-amber-200 via-amber-400 to-blue-500' },
  { id: 'vintage', label: 'Vintage', css: 'contrast(1.15) brightness(0.95) sepia(0.45)', swatch: 'from-stone-600 via-amber-700 to-stone-300' },
  { id: 'vivid', label: 'Vivid', css: 'saturate(1.45) contrast(1.1)', swatch: 'from-rose-400 via-sky-400 to-cyan-400' },
  { id: 'cool', label: 'Cool', css: 'brightness(1.05) contrast(1.08) hue-rotate(15deg) saturate(1.15)', swatch: 'from-sky-300 via-blue-500 to-indigo-700' },
  { id: 'noir', label: 'Noir', css: 'grayscale(0.9) contrast(1.45) brightness(0.9)', swatch: 'from-black via-zinc-800 to-zinc-500' }
];

export function getContrastTextColor(hexColor) {
  if (!hexColor || !/^#[0-9a-f]{6}$/i.test(hexColor)) return '#09090b';
  const r = parseInt(hexColor.slice(1, 3), 16);
  const g = parseInt(hexColor.slice(3, 5), 16);
  const b = parseInt(hexColor.slice(5, 7), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.58 ? '#09090b' : '#ffffff';
}

export function loadImageAsync(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export function drawContainSticker(ctx, img, boxSize) {
  const iw = img.naturalWidth || boxSize;
  const ih = img.naturalHeight || boxSize;
  const ratio = Math.min(boxSize / iw, boxSize / ih);
  const dw = iw * ratio;
  const dh = ih * ratio;
  ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
}

/**
 * Computes logical canvas dimensions for a photostrip template.
 */
export function computeStripCanvasMetrics(tpl) {
  const isTwinStrip = Boolean(tpl?.isTwinStrip || tpl?.layoutType === 'twin-strip-4');
  const isGrid = !isTwinStrip && (tpl?.isGrid || tpl?.layoutType === 'grid-4');
  const totalSlots = tpl?.shots || 4;
  const customW = tpl?.customFrameWidth || (isTwinStrip ? 360 : isGrid ? 300 : 220);
  const customH =
    tpl?.customFrameHeight ||
    (isTwinStrip ? 480 : isGrid ? 380 : totalSlots === 2 ? 400 : totalSlots === 3 ? 480 : 560);
  const canvasWidth = isTwinStrip ? 360 : isGrid ? 420 : totalSlots === 2 ? 240 : 230;
  const canvasHeight = Math.round(canvasWidth * (customH / customW));
  return { isTwinStrip, isGrid, totalSlots, customW, customH, canvasWidth, canvasHeight };
}

/**
 * Computes default scale so any strip (template or uploaded file) fits nicely inside the 9:16 stage.
 */
export function getStripBaseScale(stripWidth, stripHeight) {
  return Math.min(
    (STAGE_WIDTH * 0.84) / Math.max(1, stripWidth),
    (STAGE_HEIGHT * 0.84) / Math.max(1, stripHeight)
  );
}

export function getDefaultActiveColor(tpl) {
  return {
    id: tpl.id,
    label: tpl.name,
    bg: tpl.frameBg || '#ffffff',
    text: tpl.textColor || '#0f172a'
  };
}

export function getColorOptionsForTemplate(tpl) {
  if (tpl.id === 'photobooth-io-grid' || tpl.isStriped) {
    return [
      { id: tpl.id, label: tpl.name || 'Default', bg: '#fce7f3', text: tpl.textColor || '#f472b6' },
      ...FRAME_COLORS
    ];
  }
  const exists = FRAME_COLORS.some((c) => c.bg?.toLowerCase() === tpl.frameBg?.toLowerCase());
  if (exists) return FRAME_COLORS;
  return [
    { id: tpl.id, label: 'Template', bg: tpl.frameBg || '#ffffff', text: tpl.textColor || '#0f172a' },
    ...FRAME_COLORS
  ];
}

function createStripedPattern(color1 = '#fce7f3', color2 = '#ffffff', stripeWidth = 8) {
  try {
    const pCanvas = document.createElement('canvas');
    pCanvas.width = stripeWidth * 2;
    pCanvas.height = stripeWidth * 2;
    const pctx = pCanvas.getContext('2d');
    if (!pctx) return color1;
    pctx.fillStyle = color1;
    pctx.fillRect(0, 0, stripeWidth, stripeWidth * 2);
    pctx.fillStyle = color2;
    pctx.fillRect(stripeWidth, 0, stripeWidth, stripeWidth * 2);
    return new fabric.Pattern({ source: pCanvas, repeat: 'repeat' });
  } catch {
    return color1;
  }
}

function drawRoundedRectPath(ctx, x, y, width, height, radius) {
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, width, height, radius);
  } else {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }
}

function renderCroppedPhotoDataUrl(photoDataUrl, targetWidth, targetHeight, borderRadius = 6, filterCss = 'none') {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const dpr = 2;
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(targetWidth * dpr);
      canvas.height = Math.round(targetHeight * dpr);
      const ctx = canvas.getContext('2d');
      ctx.scale(dpr, dpr);

      ctx.beginPath();
      drawRoundedRectPath(ctx, 0, 0, targetWidth, targetHeight, borderRadius);
      ctx.clip();

      const imgRatio = img.naturalWidth / img.naturalHeight;
      const targetRatio = targetWidth / targetHeight;
      let sWidth, sHeight, sx, sy;
      if (imgRatio > targetRatio) {
        sHeight = img.naturalHeight;
        sWidth = sHeight * targetRatio;
        sx = (img.naturalWidth - sWidth) / 2;
        sy = 0;
      } else {
        sWidth = img.naturalWidth;
        sHeight = sWidth / targetRatio;
        sx = 0;
        sy = (img.naturalHeight - sHeight) / 2;
      }

      if (filterCss && filterCss !== 'none') {
        ctx.filter = filterCss;
      }
      ctx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, targetWidth, targetHeight);
      ctx.filter = 'none';
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => resolve(null);
    img.src = photoDataUrl;
  });
}

async function createCroppedPhotoElement(photoDataUrl, targetWidth, targetHeight, borderRadius = 6, filterCss = 'none') {
  const dataUrl = await renderCroppedPhotoDataUrl(photoDataUrl, targetWidth, targetHeight, borderRadius, filterCss);
  if (!dataUrl) return null;
  const dpr = 2;
  try {
    const fabricImg = await fabric.FabricImage.fromURL(dataUrl);
    fabricImg.set({
      originX: 'left',
      originY: 'top',
      scaleX: 1 / dpr,
      scaleY: 1 / dpr,
      selectable: false,
      evented: false
    });
    return fabricImg;
  } catch {
    return null;
  }
}

/**
 * Renders a captured photostrip offscreen at 3x print resolution using Fabric StaticCanvas.
 * Used both for crisp stage previews and high-resolution exports across multiple strips.
 */
export async function renderCapturedPhotostrip({ template, photos = [], activeColor, filterId = 'none' }) {
  const { isTwinStrip, isGrid, totalSlots, customW, canvasWidth, canvasHeight } = computeStripCanvasMetrics(template);
  const colorObj = activeColor || getDefaultActiveColor(template);
  const filterCss = PHOTO_FILTERS.find((f) => f.id === filterId)?.css || 'none';

  const isStriped =
    colorObj?.id === 'photobooth-io-grid' ||
    (colorObj?.id === template.id && template.isStriped && !template.customBgImage);
  const initialBg = isStriped
    ? createStripedPattern('#fce7f3', '#ffffff', 8)
    : colorObj?.bg || template.frameBg || '#ffffff';

  const fc = new fabric.StaticCanvas(null, {
    width: canvasWidth,
    height: canvasHeight,
    backgroundColor: initialBg,
    renderOnAddRemove: false
  });

  try {
    // 0. Custom Background Graphic if active color matches template default
    if (template.customBgImage && colorObj?.id === template.id) {
      try {
        const bgImg = await fabric.FabricImage.fromURL(template.customBgImage);
        if (bgImg) {
          const fitMode = template.bgFitMode || 'stretch';
          const scale = template.bgScale || 1.0;
          const posX = template.bgPosX || 0;
          const posY = template.bgPosY || 0;
          const rot = template.bgRotation || 0;
          const op = (template.bgOpacity ?? 100) / 100;
          const imgWidth = bgImg.width || 1;
          const imgHeight = bgImg.height || 1;

          if (fitMode === 'stretch') {
            bgImg.set({
              originX: 'left',
              originY: 'top',
              left: posX,
              top: posY,
              scaleX: (canvasWidth / imgWidth) * scale,
              scaleY: (canvasHeight / imgHeight) * scale,
              angle: rot,
              opacity: op
            });
          } else {
            const baseScale = Math.max(canvasWidth / imgWidth, canvasHeight / imgHeight);
            bgImg.set({
              originX: 'center',
              originY: 'center',
              left: canvasWidth / 2 + posX,
              top: canvasHeight / 2 + posY,
              scaleX: baseScale * scale,
              scaleY: baseScale * scale,
              angle: rot,
              opacity: op
            });
          }
          fc.backgroundImage = bgImg;
        }
      } catch (e) {
        console.warn('Error loading custom background image:', e);
      }
    }

    // 1. Header text
    if (template.headerText) {
      const headerText = new fabric.IText(template.headerText, {
        left: canvasWidth / 2,
        top: 22,
        originX: 'center',
        originY: 'center',
        fontFamily: 'sans-serif',
        fontSize: isGrid ? 13 : 11,
        fontWeight: 'bold',
        letterSpacing: 60,
        fill: colorObj.text || '#0f172a'
      });
      fc.add(headerText);
    }

    // 2. Photos by layout geometry
    const scaleFactor = canvasWidth / customW;

    if (isTwinStrip) {
      const slotW = Math.round(134 * scaleFactor);
      const slotH = Math.round(83 * scaleFactor);
      const slotGapY = Math.round(4 * scaleFactor);
      const startY = Math.round(55 * scaleFactor);
      const photoRx = template.photoRadius != null ? Math.round(template.photoRadius * scaleFactor) : 7;
      const ticketColumnsX = [Math.round(28 * scaleFactor), Math.round(198 * scaleFactor)];

      for (const colX of ticketColumnsX) {
        for (let i = 0; i < Math.min(totalSlots, 4); i++) {
          const posY = startY + i * (slotH + slotGapY);
          const photoData = photos[i];
          if (!photoData) continue;
          const fabricImg = await createCroppedPhotoElement(photoData, slotW, slotH, photoRx, filterCss);
          if (fabricImg) {
            fabricImg.set({ left: colX, top: posY, originX: 'left', originY: 'top' });
            fc.add(fabricImg);
          }
        }
      }
    } else if (isGrid) {
      const padding = template.slotPadding != null ? Math.round(template.slotPadding * scaleFactor) : 18;
      const topOffset = template.headerText ? Math.round(36 * scaleFactor) : 20;
      const bottomOffset = template.footerText ? Math.round(48 * scaleFactor) : 32;
      const gap = template.slotGap != null ? Math.round(template.slotGap * scaleFactor) : 12;
      const colWidth = (canvasWidth - padding * 2 - gap) / 2;
      const rowHeight = (canvasHeight - topOffset - bottomOffset - gap) / 2;
      const photoPad = 3;
      const photoRx = template.photoRadius != null ? Math.round(template.photoRadius * scaleFactor) : 10;

      for (let i = 0; i < Math.min(totalSlots, 4); i++) {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const posX = padding + col * (colWidth + gap);
        const posY = topOffset + row * (rowHeight + gap);
        fc.add(
          new fabric.Rect({
            left: posX,
            top: posY,
            originX: 'left',
            originY: 'top',
            width: colWidth,
            height: rowHeight,
            fill: '#ffffff',
            rx: photoRx,
            ry: photoRx
          })
        );
      }

      for (let i = 0; i < Math.min(totalSlots, 4); i++) {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const posX = padding + col * (colWidth + gap);
        const posY = topOffset + row * (rowHeight + gap);
        const photoData = photos[i];
        if (!photoData) continue;
        const photoW = colWidth - photoPad * 2;
        const photoH = rowHeight - photoPad * 2;
        const photoRad = Math.max(2, photoRx - 2);
        const fabricImg = await createCroppedPhotoElement(photoData, photoW, photoH, photoRad, filterCss);
        if (fabricImg) {
          fabricImg.set({ left: posX + photoPad, top: posY + photoPad, originX: 'left', originY: 'top' });
          fc.add(fabricImg);
        }
      }
    } else {
      const framePadding = template.slotPadding != null ? Math.round(template.slotPadding * scaleFactor) : 14;
      const availableWidth = canvasWidth - framePadding * 2;
      const headerSpace =
        template.slotTopOffset != null
          ? Math.round(template.slotTopOffset * scaleFactor)
          : template.headerText
          ? Math.round(36 * scaleFactor)
          : 22;
      const footerSpace =
        template.slotBottomOffset != null
          ? Math.round(template.slotBottomOffset * scaleFactor)
          : template.footerText
          ? Math.round(36 * scaleFactor)
          : 24;
      const slotGap = template.slotGap != null ? Math.round(template.slotGap * scaleFactor) : 10;
      const totalGaps = (totalSlots - 1) * slotGap;
      const availableHeightForPhotos = canvasHeight - headerSpace - footerSpace - totalGaps;
      const slotHeight = availableHeightForPhotos / totalSlots;
      const photoRx = template.photoRadius != null ? Math.round(template.photoRadius * scaleFactor) : 6;

      if (template.frameBg !== '#ffffff' && template.frameBg !== 'transparent' && !template.customBgImage) {
        for (let i = 0; i < totalSlots; i++) {
          const topPosition = headerSpace + i * (slotHeight + slotGap);
          fc.add(
            new fabric.Rect({
              left: framePadding - 1,
              top: topPosition - 1,
              originX: 'left',
              originY: 'top',
              width: availableWidth + 2,
              height: slotHeight + 2,
              fill: 'rgba(255, 255, 255, 0.12)',
              rx: photoRx,
              ry: photoRx
            })
          );
        }
      }

      for (let i = 0; i < totalSlots; i++) {
        const topPosition = headerSpace + i * (slotHeight + slotGap);
        const photoData = photos[i];
        if (!photoData) continue;
        const fabricImg = await createCroppedPhotoElement(photoData, availableWidth, slotHeight, photoRx, filterCss);
        if (fabricImg) {
          fabricImg.set({ left: framePadding, top: topPosition, originX: 'left', originY: 'top' });
          fc.add(fabricImg);
        }
      }
    }

    // 2.5 Foreground Frame Overlay Image
    if (template.customOverlayImage) {
      try {
        const overlayImg = await fabric.FabricImage.fromURL(template.customOverlayImage);
        if (overlayImg) {
          const imgW = overlayImg.width || 1;
          const imgH = overlayImg.height || 1;
          overlayImg.set({
            left: 0,
            top: 0,
            originX: 'left',
            originY: 'top',
            scaleX: canvasWidth / imgW,
            scaleY: canvasHeight / imgH
          });
          fc.add(overlayImg);
        }
      } catch (err) {
        console.warn('Could not load frame overlay image:', err);
      }
    }

    // 3. Footer Branding
    if (template.footerText) {
      const footerY = isGrid ? canvasHeight - 22 : canvasHeight - 20;
      const brandText = new fabric.IText(template.footerText, {
        left: canvasWidth / 2,
        top: footerY,
        originX: 'center',
        originY: 'center',
        fontFamily: 'monospace',
        fontSize: isGrid ? 14 : 10,
        fontWeight: 'bold',
        letterSpacing: isGrid ? 80 : 40,
        fill: colorObj?.text || template.textColor || '#0f172a'
      });
      fc.add(brandText);
    }

    // 4. Built-in custom frame stickers
    const activeStickers = Array.isArray(template.selectedStickers) ? template.selectedStickers : [];
    for (let idx = 0; idx < activeStickers.length; idx++) {
      const stk = activeStickers[idx];
      const isObj = typeof stk === 'object' && stk !== null;
      const src = isObj ? stk.src : stk;
      const xPercent = isObj && typeof stk.x === 'number' ? stk.x : ((idx + 1) / (activeStickers.length + 1)) * 100;
      const yPercent = isObj && typeof stk.y === 'number' ? stk.y : (isGrid ? 92 : 94);
      const posX = (xPercent / 100) * canvasWidth;
      const posY = (yPercent / 100) * canvasHeight;

      if (typeof src === 'string' && (src.startsWith('/') || src.includes('.'))) {
        try {
          const stickerImg = await fabric.FabricImage.fromURL(src);
          if (stickerImg) {
            const baseSize = isGrid ? 46 : 38;
            const scale = (baseSize / Math.max(stickerImg.width || baseSize, stickerImg.height || baseSize)) * (isObj?.scale || 1);
            stickerImg.set({ left: posX, top: posY, originX: 'center', originY: 'center', scaleX: scale, scaleY: scale });
            fc.add(stickerImg);
          }
        } catch {}
      } else if (src) {
        fc.add(
          new fabric.IText(String(src), {
            left: posX,
            top: posY,
            originX: 'center',
            originY: 'center',
            fontSize: isGrid ? 18 : 14
          })
        );
      }
    }

    fc.renderAll();
    const previewUrl = fc.toDataURL({
      format: 'png',
      quality: 1.0,
      multiplier: 3
    });

    return { previewUrl, width: canvasWidth, height: canvasHeight };
  } finally {
    fc.dispose();
  }
}

/**
 * Normalizes published frames from useFrameStore and merges them with built-in templates.
 */
export function buildCombinedTemplates(publishedFrames = [], builtInTemplates = []) {
  const dynamicTemplates = (publishedFrames || []).map((f) => ({
    id: f._id,
    _id: f._id,
    name: f.name,
    shots: f.shots || (f.layoutType === 'grid-4' ? 4 : f.layoutType === 'strip-3' ? 3 : f.layoutType === 'strip-2' ? 2 : 4),
    size: f.size || (f.layoutType === 'grid-4' ? '6x4 in' : '6x2 in'),
    category: 'Custom Frames',
    badge: f.badge || 'CUSTOM',
    frameBg: f.frameBg || '#ffffff',
    textColor: f.textColor || '#18181b',
    isStriped: f.isStriped || false,
    showDate: f.showDate !== false,
    fontFamily: f.fontFamily || 'font-mono',
    bgTab: f.bgTab || 'preset',
    isGrid: f.layoutType === 'grid-4',
    isTwinStrip: Boolean(f.isTwinStrip || f.layoutType === 'twin-strip-4'),
    layoutType: f.layoutType,
    customBgImage: f.customBgImage,
    customBgName: f.customBgName,
    customOverlayImage: f.customOverlayImage,
    bgFitMode: f.bgFitMode,
    bgScale: f.bgScale,
    bgPosX: f.bgPosX,
    bgPosY: f.bgPosY,
    bgRotation: f.bgRotation,
    bgOpacity: f.bgOpacity,
    customFrameWidth: f.customFrameWidth || (f.layoutType === 'grid-4' ? 300 : 220),
    customFrameHeight:
      f.customFrameHeight ||
      (f.layoutType === 'grid-4' ? 380 : f.layoutType === 'strip-2' ? 400 : f.layoutType === 'strip-3' ? 480 : 560),
    slotOpacity: f.slotOpacity,
    showPhotoSlots: f.showPhotoSlots,
    slotFitMode: f.slotFitMode,
    cornerRadius: f.cornerRadius,
    slotPadding: f.slotPadding,
    slotGap: f.slotGap,
    slotTopOffset: f.slotTopOffset,
    slotBottomOffset: f.slotBottomOffset,
    photoRadius: f.photoRadius,
    headerText: f.headerText,
    footerText: f.footerText,
    selectedStickers: f.selectedStickers,
    isCustomFrame: true
  }));

  return [...dynamicTemplates, ...builtInTemplates];
}
