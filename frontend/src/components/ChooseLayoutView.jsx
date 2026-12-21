import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { usePhotoboothStore } from '../stores/usePhotoboothStore';
import { useFrameStore } from '../stores/useFrameStore';
import { TEMPLATES } from '../utils/templateDefinitions';

// SVG Sky & Grass hill placeholder graphic matching the reference image mockup
function MockupAperture({
  count = 4,
  frameBg = '#ffffff',
  textColor = '#18181b',
  isStriped = false,
  style = 'normal',
  isGrid = false,
  isTwinStrip = false,
  customBgImage = null,
  customOverlayImage = null,
  bgFitMode = 'stretch',
  bgScale = 1,
  bgPosX = 0,
  bgPosY = 0,
  bgRotation = 0,
  bgOpacity = 100,
  bgTab = 'preset',
  headerText = '',
  footerText = 'foto booth',
  stickers = [],
  customFrameWidth = null,
  customFrameHeight = null,
  slotPadding = null,
  slotGap = null,
  cornerRadius = null,
  photoRadius = null,
  slotTopOffset = null,
  slotBottomOffset = null,
  slotOpacity = 85,
  slotFitMode = 'aspect',
}) {
  const apertures = Array.from({ length: count });
  const frameW = customFrameWidth || (isTwinStrip ? 360 : isGrid ? 300 : 220);
  const frameH = customFrameHeight || (isTwinStrip ? 480 : isGrid ? 380 : count === 2 ? 400 : count === 3 ? 480 : 560);
  const cardW = isTwinStrip || isGrid ? 180 : 100;
  const scaleRatio = cardW / frameW;

  if (isTwinStrip) {
    return (
      <div
        className="w-36 sm:w-44 md:w-48 max-w-full shadow-xl relative overflow-hidden select-none transition-all"
        style={{
          aspectRatio: `${frameW} / ${frameH}`,
          backgroundColor: frameBg || '#6d1114',
          borderRadius: cornerRadius != null ? `${Math.max(8, Math.round(cornerRadius * scaleRatio))}px` : '12px',
        }}
      >
        {customBgImage && (
          <img
            src={customBgImage}
            alt="Twin Ticket Frame"
            className="absolute inset-0 w-full h-full object-fill pointer-events-none select-none z-0"
          />
        )}

        {/* Left & Right Ticket 4-Slot Columns */}
        {[7.7778, 55.0].map((leftPct, colIdx) => (
          <div
            key={colIdx}
            className="absolute flex flex-col pointer-events-none z-10"
            style={{
              left: `${leftPct}%`,
              top: '11.4583%',
              width: '37.2222%',
              height: '71.6667%',
              gap: '1.16%',
            }}
          >
            {apertures.map((_, i) => (
              <div
                key={i}
                className="flex-1 min-h-0 border border-sky-300/60 overflow-hidden relative shadow-inner flex items-center justify-center"
                style={{
                  borderRadius: photoRadius != null ? `${Math.max(3, Math.round(photoRadius * scaleRatio))}px` : '4px',
                  backgroundColor: `rgba(186, 230, 253, ${(slotOpacity ?? 85) / 100})`,
                }}
              >
                <div className="absolute top-0.5 left-1 w-2 h-1 bg-white/80 rounded-full blur-[0.3px]" />
                <div className="absolute top-1 right-1 w-2.5 h-1.5 bg-white/80 rounded-full blur-[0.3px]" />
                <div className="absolute bottom-0 inset-x-0 h-2.5 bg-emerald-500 rounded-t-[100%]" />
                <span className="text-[7px] font-black text-sky-900/70 z-10">{i + 1}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  }

  if (isGrid) {
    return (
      <div
        className="w-36 sm:w-44 md:w-48 max-w-full shadow-xl flex flex-col justify-between relative overflow-hidden select-none transition-all"
        style={{
          aspectRatio: `${frameW} / ${frameH}`,
          backgroundColor: frameBg,
          borderRadius: cornerRadius != null ? `${Math.max(6, Math.round(cornerRadius * scaleRatio))}px` : '12px',
          padding: slotPadding != null ? `${Math.max(6, Math.round(slotPadding * scaleRatio))}px` : '10px',
          background: customBgImage
            ? undefined
            : 'repeating-linear-gradient(90deg, #fce7f3, #fce7f3 8px, #ffffff 8px, #ffffff 16px)',
        }}
      >
        {/* Custom Background Image if present */}
        {customBgImage && (
          <div className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0">
            <img
              src={customBgImage}
              alt="Custom Frame Background"
              className="w-full h-full select-none"
              style={{
                objectFit: bgFitMode === 'stretch' ? 'fill' : bgFitMode === 'contain' ? 'contain' : 'cover',
                opacity: (bgOpacity ?? 100) / 100,
                transform:
                  bgTab === 'upload' && (bgScale !== 1 || bgPosX !== 0 || bgPosY !== 0 || bgRotation !== 0)
                    ? `translate(${bgPosX * scaleRatio}px, ${bgPosY * scaleRatio}px) scale(${bgScale}) rotate(${bgRotation}deg)`
                    : undefined,
                transformOrigin: 'center center',
              }}
            />
          </div>
        )}

        {/* Header Text if present */}
        {headerText && (
          <div className="text-center pb-1 relative z-10 pointer-events-none">
            <span
              className="text-[8px] font-bold tracking-widest uppercase block truncate font-mono"
              style={{ color: textColor || '#18181b' }}
            >
              {headerText}
            </span>
          </div>
        )}

        {/* 2x2 Grid Apertures */}
        <div
          className="grid grid-cols-2 flex-1 min-h-0 relative z-10 pointer-events-none"
          style={{ gap: `${Math.max(3, Math.round((slotGap ?? 8) * scaleRatio))}px` }}
        >
          {apertures.map((_, i) => (
            <div
              key={i}
              className="border border-sky-300/60 overflow-hidden relative shadow-inner flex items-center justify-center"
              style={{
                borderRadius: photoRadius != null ? `${Math.max(3, Math.round(photoRadius * scaleRatio))}px` : '6px',
                backgroundColor: `rgba(186, 230, 253, ${(slotOpacity ?? 85) / 100})`,
              }}
            >
              <div className="absolute top-1 left-1.5 w-2.5 h-1.5 bg-white/80 rounded-full blur-[0.4px]" />
              <div className="absolute top-1.5 right-1.5 w-3 h-2 bg-white/80 rounded-full blur-[0.4px]" />
              <div className="absolute bottom-0 inset-x-0 h-3 bg-emerald-500 rounded-t-[100%]" />
              <span className="text-[9px] font-black text-sky-900/60 z-10">{i + 1}</span>
            </div>
          ))}
        </div>

        {/* Footer Text */}
        <div className="text-center pt-1.5 relative z-10 pointer-events-none">
          <span
            className="text-[9px] font-bold tracking-widest font-mono lowercase block truncate"
            style={{ color: textColor || '#f472b6' }}
          >
            {footerText || 'foto booth'}
          </span>
        </div>

        {/* Placed Stickers Overlay - RENDERED AT z-30 ON TOP OF APERTURES */}
        {stickers && stickers.length > 0 && (
          <div className="absolute inset-0 pointer-events-none z-30 overflow-hidden">
            {stickers.map((stk, idx) => {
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
                  className="absolute text-[12px] drop-shadow-sm select-none"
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
  }

  // Classic Vertical Strip Mockup
  const hasCustomVerticalOffsets = slotTopOffset != null || slotBottomOffset != null;
  const sidePad = slotPadding != null ? Math.max(4, Math.round(slotPadding * scaleRatio)) : 8;
  const topPad = slotTopOffset != null ? Math.round(slotTopOffset * scaleRatio) : sidePad;
  const bottomPad = slotBottomOffset != null ? Math.round(slotBottomOffset * scaleRatio) : sidePad;
  const hideDefaultFooter = Boolean(customBgImage && !footerText);

  return (
    <div
      className={`w-24 md:w-28 flex flex-col justify-between relative overflow-hidden transition-all select-none ${
        frameBg === 'transparent' ? 'drop-shadow-xl' : 'shadow-xl'
      }`}
      style={{
        aspectRatio: `${frameW} / ${frameH}`,
        backgroundColor: frameBg,
        borderRadius: cornerRadius != null ? `${Math.max(0, Math.round(cornerRadius * scaleRatio))}px` : '8px',
        padding: hasCustomVerticalOffsets
          ? `${topPad}px ${sidePad}px ${bottomPad}px ${sidePad}px`
          : `${sidePad}px`,
        background: isStriped && !customBgImage
          ? 'repeating-linear-gradient(90deg, #fce7f3, #fce7f3 6px, #ffffff 6px, #ffffff 12px)'
          : undefined,
      }}
    >
      {/* Custom Background Image if present */}
      {customBgImage && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0">
          <img
            src={customBgImage}
            alt="Custom Background"
            className="w-full h-full select-none"
            style={{
              objectFit: bgFitMode === 'stretch' ? 'fill' : bgFitMode === 'contain' ? 'contain' : 'cover',
              opacity: (bgOpacity ?? 100) / 100,
              transform:
                bgTab === 'upload' && (bgScale !== 1 || bgPosX !== 0 || bgPosY !== 0 || bgRotation !== 0)
                  ? `translate(${bgPosX * scaleRatio}px, ${bgPosY * scaleRatio}px) scale(${bgScale}) rotate(${bgRotation}deg)`
                  : undefined,
              transformOrigin: 'center center',
            }}
          />
        </div>
      )}

      {/* Decorative Overlays per style */}
      {style === 'caution' && (
        <>
          <div className="absolute -top-1 left-0 right-0 h-3 bg-yellow-400 text-black text-[6px] font-black tracking-tighter flex items-center justify-around rotate-[-3deg] z-10 shadow">
            <span>CAUTION</span>
            <span>HOT</span>
          </div>
          <div className="absolute -bottom-1 left-0 right-0 h-3 bg-yellow-400 text-black text-[6px] font-black tracking-tighter flex items-center justify-around rotate-[3deg] z-10 shadow">
            <span>CAUTION</span>
            <span>HOT</span>
          </div>
        </>
      )}

      {style === 'halloween' && (
        <div className="absolute top-1 right-1 text-[10px] z-10">🎃</div>
      )}

      {style === 'devil' && (
        <div className="absolute top-1 left-1 text-[10px] z-10">😈</div>
      )}

      {style === 'willow' && (
        <div className="absolute top-1 right-1 text-[10px] z-10">🎀</div>
      )}

      {/* Header Text if present */}
      {headerText && (
        <div className="text-center pb-0.5 relative z-10 pointer-events-none">
          <span
            className="text-[7px] font-bold tracking-widest uppercase block truncate font-mono"
            style={{ color: textColor || '#18181b' }}
          >
            {headerText}
          </span>
        </div>
      )}

      {/* Vertical Photo Apertures */}
      <div
        className="flex flex-col flex-1 min-h-0 justify-between relative z-10 pointer-events-none"
        style={{ gap: `${Math.max(2, Math.round((slotGap ?? 8) * scaleRatio))}px` }}
      >
        {apertures.map((_, i) => (
          <div
            key={i}
            className={`${slotFitMode === 'fill' ? 'flex-1 min-h-0 w-full' : 'aspect-[4/3]'} border border-sky-300/60 overflow-hidden relative shadow-inner flex items-center justify-center`}
            style={{
              borderRadius: photoRadius != null ? `${Math.max(2, Math.round(photoRadius * scaleRatio))}px` : '4px',
              backgroundColor: `rgba(186, 230, 253, ${(slotOpacity ?? 85) / 100})`,
            }}
          >
            {/* Cartoon Sky Clouds */}
            <div className="absolute top-0.5 left-1 w-2.5 h-1.5 bg-white/80 rounded-full blur-[0.3px]" />
            <div className="absolute top-1 right-1 w-3 h-2 bg-white/80 rounded-full blur-[0.3px]" />
            {/* Cartoon Green Hill */}
            <div className="absolute bottom-0 inset-x-0 h-2.5 bg-emerald-500 rounded-t-[100%]" />
            <span className="text-[8px] font-black text-sky-900/60 z-10">{i + 1}</span>
          </div>
        ))}
      </div>

      {/* Footer Branding Area */}
      {!hideDefaultFooter && (
        <div className="py-0.5 text-center relative z-10 pointer-events-none">
          <span
            className="text-[7px] font-bold tracking-widest uppercase font-mono block opacity-85 truncate"
            style={{ color: textColor || (style === 'devil' || frameBg === '#ffffff' ? '#1e293b' : '#ffffff') }}
          >
            {footerText || 'foto booth'}
          </span>
        </div>
      )}

      {/* Foreground Overlay Image (e.g., doodles/lyrics overlapping photo borders) */}
      {customOverlayImage && (
        <img
          src={customOverlayImage}
          alt="Frame Overlay"
          className="absolute inset-0 w-full h-full object-fill pointer-events-none select-none z-20"
        />
      )}

      {/* Freely Placed Frame Stickers Overlay - RENDERED AT z-30 ON TOP OF APERTURES */}
      {stickers && stickers.length > 0 && (
        <div className="absolute inset-0 pointer-events-none z-30 overflow-hidden">
          {stickers.map((stk, idx) => {
            const isObj = typeof stk === 'object' && stk !== null;
            const src = isObj ? stk.src : stk;
            const x = isObj && typeof stk.x === 'number' ? stk.x : 50;
            const y = isObj && typeof stk.y === 'number' ? stk.y : 8;
            const isImg = typeof src === 'string' && (src.startsWith('/') || src.includes('.'));
            const scale = isObj && typeof stk.scale === 'number' ? stk.scale : 1;
            const pixelSize = Math.max(14, Math.round(32 * scale * scaleRatio));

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
                className="absolute text-[11px] drop-shadow-sm select-none"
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
}

const CATEGORIES = [
  'All',
  'Custom Frames',
  'Classic Strips',
  'Studio',
  'Filter Booths',
  'Special Formats',
  'Events'
];

export default function ChooseLayoutView({ onConfirmLayout, onBack, searchQuery = '' }) {
  const { selectedTemplate, setSelectedTemplate, capturedPhotos, darkMode } = usePhotoboothStore();
  const { publishedFrames, fetchPublishedFrames } = useFrameStore();
  const [activeCategory, setActiveCategory] = useState('All');

  // Load published frames from backend API on mount
  useEffect(() => {
    fetchPublishedFrames();
  }, [fetchPublishedFrames]);

  // Combine dynamic published frames with default templates
  const allTemplates = React.useMemo(() => {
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
      customFrameHeight: f.customFrameHeight || (f.layoutType === 'grid-4' ? 380 : f.layoutType === 'strip-2' ? 400 : f.layoutType === 'strip-3' ? 480 : 560),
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
      isCustomFrame: true,
    }));

    return [...dynamicTemplates, ...TEMPLATES];
  }, [publishedFrames]);

  // Filter templates by category & search query
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredTemplates = allTemplates.filter((tpl) => {
    const matchesCategory =
      activeCategory === 'All'
        ? true
        : activeCategory === 'Custom Frames'
          ? tpl.category === 'Custom Frames' || tpl.isCustomFrame
          : activeCategory === 'Classic Strips'
            ? tpl.category === 'Classic Strips' || (!tpl.isGrid && tpl.shots === 4)
            : tpl.category === activeCategory;

    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;

    const haystack = [tpl.name, tpl.category, tpl.badge, tpl.size]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });

  const handleCategoryChange = (cat) => {
    setActiveCategory(cat);
  };

  const handleCardClick = (tpl) => {
    setSelectedTemplate(tpl);
    if (tpl.shots) {
      usePhotoboothStore.getState().setSelectedLayout(tpl.shots);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-80px)] flex flex-col justify-between items-center px-4 py-6 md:py-8 overflow-x-clip select-none">
      {/* Central Blended Blue Ambient Glow */}
      <div
        className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] md:w-[850px] h-[400px] md:h-[500px] rounded-full blur-[130px] pointer-events-none -z-10 transition-colors duration-500 ${
          darkMode
            ? 'bg-gradient-to-tr from-blue-600/20 via-sky-500/15 to-blue-500/20'
            : 'bg-gradient-to-tr from-sky-400/20 via-blue-400/15 to-sky-300/15'
        }`}
      />

      {/* Header Section */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-1.5"
      >
        <h1 className={`text-4xl md:text-5xl font-black tracking-tight ${darkMode ? 'text-white' : 'text-zinc-950'}`}>
          Choose your layout
        </h1>
        <p className={`text-xs md:text-sm font-medium ${darkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
          Select from our collection of photo booth layouts and print templates
        </p>
      </motion.div>

      {/* Filter Categories Pills (swipable single row on mobile, centered wrap on desktop) */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="w-full max-w-3xl overflow-x-auto touch-pan-x overscroll-x-contain no-scrollbar my-4 md:my-6"
      >
        <div className="flex items-center justify-start md:justify-center flex-nowrap md:flex-wrap gap-2 md:gap-3 w-max md:w-full px-1 pb-1 mx-auto">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => handleCategoryChange(cat)}
              className={`shrink-0 whitespace-nowrap px-5 py-2 rounded-full text-xs md:text-sm font-bold transition-all cursor-pointer ${
                activeCategory === cat
                  ? 'bg-gradient-to-r from-sky-400 to-blue-600 text-white shadow-md shadow-blue-500/30 border border-blue-600'
                  : darkMode
                  ? 'bg-zinc-900 text-zinc-300 hover:text-white border border-zinc-800 hover:border-zinc-700'
                  : 'bg-white text-zinc-700 hover:text-zinc-950 border border-zinc-200 hover:border-zinc-300 shadow-sm'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Layouts Grid Area (4 cols lg, 3 cols md, 2 cols sm) */}
      <div className="w-full max-w-6xl mx-auto px-2 sm:px-4 my-2 flex-1">
        {filteredTemplates.length === 0 ? (
          <div className="py-16 text-center">
            <p className={`text-sm font-medium ${darkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
              No layouts found matching "{searchQuery}".
            </p>
          </div>
        ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10 items-end justify-items-center py-6">
          {filteredTemplates.map((tpl) => {
            const isSelected = selectedTemplate?.id === tpl.id;

            return (
              <motion.div
                key={tpl.id}
                data-template-id={tpl.id}
                whileHover={{ y: -6 }}
                onClick={() => handleCardClick(tpl)}
                className={`w-full flex flex-col items-center cursor-pointer group transition-all relative select-none ${
                  isSelected ? 'scale-105' : 'opacity-90 hover:opacity-100'
                }`}
              >
                {/* Card Frame Preview Container */}
                <div
                  className={`relative p-2.5 rounded-2xl transition-all shadow-sm ${
                    isSelected
                      ? 'ring-4 ring-blue-500 shadow-[0_12px_30px_rgba(37,99,235,0.35)] bg-zinc-950/20'
                      : darkMode
                      ? 'bg-zinc-900/90 border border-zinc-800 hover:border-zinc-700'
                      : 'bg-white border border-zinc-200 hover:border-zinc-300 hover:shadow-md'
                  }`}
                >
                  <MockupAperture
                    count={tpl.shots}
                    frameBg={tpl.frameBg}
                    textColor={tpl.textColor}
                    isStriped={tpl.isStriped}
                    style={tpl.style}
                    isGrid={tpl.isGrid}
                    isTwinStrip={tpl.isTwinStrip}
                    customBgImage={tpl.customBgImage}
                    customOverlayImage={tpl.customOverlayImage}
                    bgFitMode={tpl.bgFitMode}
                    bgScale={tpl.bgScale}
                    bgPosX={tpl.bgPosX}
                    bgPosY={tpl.bgPosY}
                    bgRotation={tpl.bgRotation}
                    bgOpacity={tpl.bgOpacity}
                    bgTab={tpl.bgTab}
                    headerText={tpl.headerText}
                    footerText={tpl.footerText}
                    stickers={tpl.selectedStickers || tpl.stickers || []}
                    customFrameWidth={tpl.customFrameWidth}
                    customFrameHeight={tpl.customFrameHeight}
                    slotPadding={tpl.slotPadding}
                    slotGap={tpl.slotGap}
                    slotTopOffset={tpl.slotTopOffset}
                    slotBottomOffset={tpl.slotBottomOffset}
                    cornerRadius={tpl.cornerRadius}
                    photoRadius={tpl.photoRadius}
                    slotOpacity={tpl.slotOpacity}
                    slotFitMode={tpl.slotFitMode}
                  />
                </div>

                {/* Card Title & Dimension Info */}
                <div className="text-center mt-3 space-y-0.5">
                  <h3
                    className={`text-xs md:text-sm tracking-tight font-bold ${
                      isSelected
                        ? 'text-blue-500'
                        : darkMode
                        ? 'text-zinc-200'
                        : 'text-zinc-800'
                    }`}
                  >
                    {tpl.name} • {tpl.shots} Photos
                  </h3>
                  <p className={`text-[11px] ${darkMode ? 'text-zinc-500' : 'text-zinc-500'}`}>
                    {tpl.size}
                  </p>
                </div>

                {/* Selected Frame Action Button */}
                {isSelected ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onConfirmLayout(tpl);
                    }}
                    className="mt-2.5 px-6 py-2 rounded-full text-xs font-black uppercase tracking-wider text-white bg-gradient-to-r from-sky-400 to-blue-600 hover:from-sky-500 hover:to-blue-700 shadow-[0_4px_16px_rgba(37,99,235,0.4)] flex items-center gap-1.5 transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                  >
                    <span>Use</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <div className="h-[34px] mt-2.5" aria-hidden="true" />
                )}
              </motion.div>
            );
          })}
        </div>
        )}
      </div>
    </div>
  );
}
