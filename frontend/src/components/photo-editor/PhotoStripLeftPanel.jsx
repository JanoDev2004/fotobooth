import React, { useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Download,
  RotateCcw,
  ChevronDown,
  Layers,
  X,
  Maximize2,
  RotateCw,
  CloudUpload
} from 'lucide-react';
import { getStripBaseScale, PHOTO_FILTERS } from '../../utils/photostripRenderer';

/**
 * Renders the 9:16 portrait stage preview (backdrop container, multiple directly movable
 * captured or uploaded photostrips, stage-wide interactive stickers) and action controls.
 */
export default function PhotoStripLeftPanel({
  darkMode,
  isDesktopPanelOpen,
  centerColClass,
  stageWidth,
  stageHeight,
  stageScale,
  stageBg,
  stageStrips,
  selectedStripId,
  onSelectStrip,
  isDraggingStrip,
  onStartStripDrag,
  onStartStripTransform,
  stageStickers,
  selectedStickerId,
  onSelectSticker,
  onStartStickerDrag,
  onStartStickerTransform,
  onDeleteSticker,
  downloadMenuOpen,
  onToggleDownloadMenu,
  downloadMenuRef,
  isExporting,
  onDownloadWithBackground,
  onDownloadStripOnly,
  onOpenSaveModal,
  onRetake
}) {
  const stageContainerRef = useRef(null);

  const handleStageEmptyPointerDown = () => {
    onSelectSticker(null);
    onSelectStrip(null);
  };

  return (
    <div
      className={`flex flex-col items-center justify-center gap-3.5 lg:h-full transition-all duration-300 ${
        centerColClass || (isDesktopPanelOpen ? 'lg:col-span-5' : 'lg:col-span-12')
      }`}
    >
      {/* Stage Backdrop Container (9:16 Portrait Instagram Story Ratio) */}
      <div
        ref={stageContainerRef}
        onMouseDown={handleStageEmptyPointerDown}
        onTouchStart={handleStageEmptyPointerDown}
        className={`relative overflow-hidden shadow-2xl border transition-colors select-none touch-none ${
          darkMode ? 'border-zinc-800' : 'border-zinc-200/90'
        }`}
        style={{
          width: `${Math.round(stageWidth * stageScale)}px`,
          height: `${Math.round(stageHeight * stageScale)}px`,
          backgroundColor: stageBg.type === 'color' || stageBg.type === 'image' ? stageBg.color : undefined,
          backgroundImage:
            stageBg.type === 'gradient' && Array.isArray(stageBg.colors)
              ? `linear-gradient(135deg, ${stageBg.colors[0]}, ${stageBg.colors[1]})`
              : undefined
        }}
      >
        {/* Uploaded Custom Stage Background Image */}
        {stageBg.type === 'image' && stageBg.imageUrl && (
          <img
            src={stageBg.imageUrl}
            alt="Stage Background"
            className="absolute inset-0 w-full h-full pointer-events-none select-none z-0"
            style={{ objectFit: stageBg.fit === 'contain' ? 'contain' : 'cover' }}
          />
        )}

        {/* Empty Stage Hint if user deleted all strips */}
        {stageStrips.length === 0 && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center p-6 text-center pointer-events-none">
            <p className={`text-xs font-bold ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
              No photostrips on stage yet. Open Customize to take, choose, or upload a photostrip!
            </p>
          </div>
        )}

        {/* Movable, Scaled & Rotated Photostrip Layers */}
        {stageStrips.map((strip) => {
          const isSelected = selectedStripId === strip.id;
          const baseScale = getStripBaseScale(strip.width, strip.height);
          const renderW = strip.width * baseScale * strip.scale * stageScale;
          const renderH = strip.height * baseScale * strip.scale * stageScale;
          const imgSrc = strip.kind === 'uploaded' ? strip.src : strip.previewUrl;
          const filterCss =
            strip.kind === 'uploaded' && strip.activePhotoFilter && strip.activePhotoFilter !== 'none'
              ? PHOTO_FILTERS.find((f) => f.id === strip.activePhotoFilter)?.css || 'none'
              : 'none';

          const computeStripCenter = () => {
            const rect = stageContainerRef.current?.getBoundingClientRect();
            if (!rect) return { cx: 0, cy: 0 };
            return {
              cx: rect.left + rect.width / 2 + strip.x * stageScale,
              cy: rect.top + rect.height / 2 + strip.y * stageScale
            };
          };

          return (
            <div
              key={strip.id}
              onMouseDown={(e) => {
                e.stopPropagation();
                onSelectSticker(null);
                onSelectStrip(strip.id);
                onStartStripDrag(strip, e.clientX, e.clientY);
              }}
              onTouchStart={(e) => {
                if (e.touches.length === 0) return;
                e.stopPropagation();
                onSelectSticker(null);
                onSelectStrip(strip.id);
                onStartStripDrag(strip, e.touches[0].clientX, e.touches[0].clientY);
              }}
              className={`absolute left-1/2 top-1/2 z-10 origin-center drop-shadow-[0_10px_24px_rgba(0,0,0,0.22)] transition-shadow ${
                isDraggingStrip && isSelected ? 'cursor-grabbing' : 'cursor-grab'
              }`}
              style={{
                width: `${renderW}px`,
                height: `${renderH}px`,
                transform: `translate(calc(-50% + ${strip.x * stageScale}px), calc(-50% + ${strip.y * stageScale}px)) rotate(${strip.rotation}deg)`
              }}
            >
              {imgSrc ? (
                <img
                  src={imgSrc}
                  alt={strip.name || 'Photostrip'}
                  draggable={false}
                  className="w-full h-full object-contain pointer-events-none select-none"
                  style={filterCss !== 'none' ? { filter: filterCss } : undefined}
                />
              ) : (
                <div className="w-full h-full rounded-lg bg-zinc-200/40 animate-pulse flex items-center justify-center">
                  <div className="w-6 h-6 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
                </div>
              )}

              {isSelected && (
                <>
                  {/* Direct Tilt / Rotate Handle (bottom-left) */}
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.stopPropagation();
                      const { cx, cy } = computeStripCenter();
                      onStartStripTransform(strip, 'rotate', e.clientX, e.clientY, cx, cy);
                    }}
                    onTouchStart={(e) => {
                      if (e.touches.length === 0) return;
                      e.stopPropagation();
                      const { cx, cy } = computeStripCenter();
                      onStartStripTransform(strip, 'rotate', e.touches[0].clientX, e.touches[0].clientY, cx, cy);
                    }}
                    title="Drag to tilt / rotate strip"
                    className="absolute -bottom-3 -left-3 w-6 h-6 rounded-full bg-blue-500 hover:bg-blue-600 text-white flex items-center justify-center shadow-lg cursor-grab z-30"
                  >
                    <RotateCw className="w-3 h-3" />
                  </button>

                  {/* Direct Resize Handle (bottom-right) */}
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.stopPropagation();
                      const { cx, cy } = computeStripCenter();
                      onStartStripTransform(strip, 'scale', e.clientX, e.clientY, cx, cy);
                    }}
                    onTouchStart={(e) => {
                      if (e.touches.length === 0) return;
                      e.stopPropagation();
                      const { cx, cy } = computeStripCenter();
                      onStartStripTransform(strip, 'scale', e.touches[0].clientX, e.touches[0].clientY, cx, cy);
                    }}
                    title="Drag to resize strip"
                    className="absolute -bottom-3 -right-3 w-6 h-6 rounded-full bg-sky-500 hover:bg-sky-600 text-white flex items-center justify-center shadow-lg cursor-nwse-resize z-30"
                  >
                    <Maximize2 className="w-3 h-3" />
                  </button>
                </>
              )}
            </div>
          );
        })}

        {/* Full-Stage Sticker Layer (can be dragged onto both photostrips and background stage) */}
        <div className="absolute inset-0 z-20 pointer-events-none">
          {stageStickers.map((stk) => {
            const isSelected = selectedStickerId === stk.id;
            const boxPx = stk.size * stk.scale * stageScale;

            const computeStageCenter = () => {
              const rect = stageContainerRef.current?.getBoundingClientRect();
              if (!rect) return { cx: 0, cy: 0 };
              return {
                cx: rect.left + rect.width / 2 + stk.x * stageScale,
                cy: rect.top + rect.height / 2 + stk.y * stageScale
              };
            };

            return (
              <div
                key={stk.id}
                onMouseDown={(e) => {
                  e.stopPropagation();
                  onSelectSticker(stk.id);
                  onStartStickerDrag(stk, e.clientX, e.clientY);
                }}
                onTouchStart={(e) => {
                  if (e.touches.length === 0) return;
                  e.stopPropagation();
                  onSelectSticker(stk.id);
                  onStartStickerDrag(stk, e.touches[0].clientX, e.touches[0].clientY);
                }}
                className={`pointer-events-auto absolute left-1/2 top-1/2 origin-center flex items-center justify-center cursor-move select-none ${
                  isSelected
                    ? 'ring-2 ring-blue-500 rounded-xl bg-blue-500/5'
                    : 'hover:ring-1 hover:ring-blue-400/60 rounded-xl'
                }`}
                style={{
                  width: `${boxPx}px`,
                  height: `${boxPx}px`,
                  transform: `translate(calc(-50% + ${stk.x * stageScale}px), calc(-50% + ${stk.y * stageScale}px)) rotate(${stk.rotation}deg)`
                }}
              >
                <img
                  src={stk.src}
                  alt="Sticker"
                  draggable={false}
                  className="w-full h-full object-contain pointer-events-none select-none drop-shadow-sm"
                />

                {isSelected && (
                  <>
                    <button
                      type="button"
                      onMouseDown={(e) => e.stopPropagation()}
                      onTouchStart={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteSticker(stk.id);
                      }}
                      title="Delete sticker"
                      className="absolute -top-2.5 -right-2.5 w-5 h-5 rounded-full bg-rose-500 hover:bg-rose-600 text-white flex items-center justify-center shadow-md cursor-pointer z-30"
                    >
                      <X className="w-3 h-3" />
                    </button>

                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.stopPropagation();
                        const { cx, cy } = computeStageCenter();
                        onStartStickerTransform(stk, 'rotate', e.clientX, e.clientY, cx, cy);
                      }}
                      onTouchStart={(e) => {
                        if (e.touches.length === 0) return;
                        e.stopPropagation();
                        const { cx, cy } = computeStageCenter();
                        onStartStickerTransform(stk, 'rotate', e.touches[0].clientX, e.touches[0].clientY, cx, cy);
                      }}
                      title="Drag to rotate"
                      className="absolute -bottom-2.5 -left-2.5 w-5 h-5 rounded-full bg-blue-500 hover:bg-blue-600 text-white flex items-center justify-center shadow-md cursor-grab z-30"
                    >
                      <RotateCw className="w-2.5 h-2.5" />
                    </button>

                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.stopPropagation();
                        const { cx, cy } = computeStageCenter();
                        onStartStickerTransform(stk, 'scale', e.clientX, e.clientY, cx, cy);
                      }}
                      onTouchStart={(e) => {
                        if (e.touches.length === 0) return;
                        e.stopPropagation();
                        const { cx, cy } = computeStageCenter();
                        onStartStickerTransform(stk, 'scale', e.touches[0].clientX, e.touches[0].clientY, cx, cy);
                      }}
                      title="Drag to resize"
                      className="absolute -bottom-2.5 -right-2.5 w-5 h-5 rounded-full bg-sky-500 hover:bg-sky-600 text-white flex items-center justify-center shadow-md cursor-nwse-resize z-30"
                    >
                      <Maximize2 className="w-2.5 h-2.5" />
                    </button>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Action Buttons Below Preview: Single-row Download Dropdown, Save to Cloud & Take Again */}
      <div className="flex items-center justify-center gap-2 w-full max-w-md pb-16 lg:pb-0">
        {/* Download Dropdown Button */}
        <div className="relative flex-1 min-w-0" ref={downloadMenuRef}>
          <button
            type="button"
            disabled={isExporting || stageStrips.length === 0}
            onClick={onToggleDownloadMenu}
            className="w-full flex items-center justify-center gap-1.5 px-3 sm:px-5 py-2.5 rounded-full font-black text-xs sm:text-sm whitespace-nowrap bg-gradient-to-r from-sky-400 to-blue-600 hover:from-sky-500 hover:to-blue-700 text-white shadow-[0_4px_16px_rgba(37,99,235,0.45)] transition-all hover:scale-105 active:scale-95 cursor-pointer disabled:opacity-60"
          >
            <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span>{isExporting ? 'Saving...' : 'Download'}</span>
            <ChevronDown className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 transition-transform ${downloadMenuOpen ? 'rotate-180' : ''}`} />
          </button>

          <AnimatePresence>
            {downloadMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: 6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.96 }}
                transition={{ duration: 0.15 }}
                className={`absolute bottom-full left-0 mb-2 min-w-[235px] sm:right-0 z-50 rounded-2xl border p-1.5 shadow-2xl ${
                  darkMode
                    ? 'bg-zinc-900 border-zinc-700 text-zinc-100'
                    : 'bg-white border-zinc-200 text-zinc-900'
                }`}
              >
                <button
                  type="button"
                  onClick={onDownloadWithBackground}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                    darkMode ? 'hover:bg-zinc-800' : 'hover:bg-sky-50'
                  }`}
                >
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-r from-sky-400 to-blue-600 text-white flex items-center justify-center shrink-0">
                    <Layers className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold leading-tight">With Background + Strip</p>
                    <p className={`text-[10px] ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                      Instagram Story PNG (1080×1920)
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={onDownloadStripOnly}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                    darkMode ? 'hover:bg-zinc-800' : 'hover:bg-sky-50'
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                      darkMode ? 'bg-zinc-800 text-sky-400' : 'bg-sky-100 text-blue-600'
                    }`}
                  >
                    <Download className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold leading-tight">Photostrip Only</p>
                    <p className={`text-[10px] ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                      3× selected strip without stage background
                    </p>
                  </div>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button
          type="button"
          disabled={isExporting || stageStrips.length === 0}
          onClick={onOpenSaveModal}
          className={`shrink-0 flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-full font-black text-xs sm:text-sm whitespace-nowrap border shadow-md transition-all hover:scale-105 active:scale-95 cursor-pointer disabled:opacity-50 ${
            darkMode
              ? 'bg-zinc-900 hover:bg-zinc-800 text-sky-400 border-zinc-800'
              : 'bg-white hover:bg-sky-50 text-blue-600 border-zinc-200'
          }`}
        >
          <CloudUpload className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span>Save</span>
        </button>

        <button
          type="button"
          onClick={onRetake}
          className={`shrink-0 flex items-center justify-center gap-1.5 px-3 sm:px-5 py-2.5 rounded-full font-black text-xs sm:text-sm whitespace-nowrap border shadow-md transition-all hover:scale-105 active:scale-95 cursor-pointer ${
            darkMode
              ? 'bg-zinc-900 hover:bg-zinc-800 text-zinc-100 border-zinc-800'
              : 'bg-white hover:bg-zinc-50 text-zinc-900 border-zinc-200'
          }`}
        >
          <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-500 shrink-0" />
          <span>{stageStrips.length > 1 ? 'Retake Strip' : 'Take Again'}</span>
        </button>
      </div>
    </div>
  );
}
