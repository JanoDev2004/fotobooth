import React, { useEffect, useMemo, useRef } from 'react';
import { motion } from 'framer-motion';
import { DEFAULT_CUSTOM_FRAMES, useFrameStore } from '../../stores/useFrameStore';
import { usePhotoboothStore } from '../../stores/usePhotoboothStore';
import { buildCombinedTemplates } from '../../utils/photostripRenderer';
import { UNSPLASH_PHOTOS as PHOTOS } from '../../utils/unsplashImages';

const FEATURED_FRAME_IDS = [
  'cinema-ticket-4',
  'xxl-memories-4',
  'every-moment-matters-3',
  'film-strip-35mm-4',
  'music-player-4'
];

const SAMPLE_SHOTS = [
  PHOTOS.girl1,
  PHOTOS.girl2,
  PHOTOS.girl3,
  PHOTOS.smile,
  PHOTOS.friends,
  PHOTOS.couple,
  PHOTOS.box1,
  PHOTOS.coffee
];

/**
 * "Pick Your Vibe" section displaying the 5 featured custom frames
 * (Vintage Ticket, Double XL, Every Moment, 35mm Film, and Music Player)
 * with original card design and hover animation.
 */
export default function PickYourVibeSection({ onStart }) {
  const { darkMode } = usePhotoboothStore();
  const { publishedFrames, fetchPublishedFrames } = useFrameStore();
  const scrollerRef = useRef(null);

  useEffect(() => {
    fetchPublishedFrames();
  }, [fetchPublishedFrames]);

  const featuredTemplates = useMemo(() => {
    const sourceFrames = publishedFrames?.length ? publishedFrames : DEFAULT_CUSTOM_FRAMES;
    const normalized = buildCombinedTemplates(sourceFrames, []);
    const byId = new Map(normalized.map((tpl) => [tpl.id, tpl]));
    const ordered = FEATURED_FRAME_IDS.map((id) => byId.get(id)).filter(Boolean);
    if (ordered.length > 0) return ordered;
    return buildCombinedTemplates(DEFAULT_CUSTOM_FRAMES, []);
  }, [publishedFrames]);

  const displayTemplates = useMemo(() => {
    if (!featuredTemplates.length) return [];
    if (featuredTemplates.length >= 9) return featuredTemplates.slice(0, 9);
    // Repeat outer strips on both sides so the concave arc bleeds edge-to-edge across the viewport
    const padCount = 2;
    const leftPad = Array.from({ length: padCount }, (_, i) =>
      featuredTemplates[(featuredTemplates.length - padCount + i + featuredTemplates.length) % featuredTemplates.length]
    );
    const rightPad = Array.from({ length: padCount }, (_, i) =>
      featuredTemplates[i % featuredTemplates.length]
    );
    return [...leftPad, ...featuredTemplates, ...rightPad];
  }, [featuredTemplates]);

  // Center the horizontal strip row on the middle card on mobile screens
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const raf = requestAnimationFrame(() => {
      if (el.scrollWidth > el.clientWidth) {
        el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [displayTemplates.length]);

  return (
    <section id="pick-your-vibe" className="w-full overflow-hidden">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-6xl mx-auto px-6 flex flex-col items-center text-center mb-10 gap-3"
      >
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight">
          Frames for every{' '}
          <span className="bg-gradient-to-r from-sky-400 to-blue-600 bg-clip-text text-transparent">
            vibe
          </span>
        </h2>
        <p
          className={`text-xs sm:text-sm max-w-md leading-relaxed ${
            darkMode ? 'text-zinc-400' : 'text-zinc-600'
          }`}
        >
          From vintage tickets to 35mm film strips and seasonal drops, tap any frame to jump straight into the booth.
        </p>
      </motion.div>

      {/* Full-bleed 3D Concave Perspective Arc of Custom Photo Strips with Edge Shadow Shade */}
      <div className="relative w-full">
        {/* Left & Right Edge Shadow Shade Overlays */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-28 md:w-40 z-30 bg-gradient-to-r ${
            darkMode ? 'from-[#090a0f] via-[#090a0f]/75 to-transparent' : 'from-[#f4f5f7] via-[#f4f5f7]/75 to-transparent'
          }`}
        />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-28 md:w-40 z-30 bg-gradient-to-l ${
            darkMode ? 'from-[#090a0f] via-[#090a0f]/75 to-transparent' : 'from-[#f4f5f7] via-[#f4f5f7]/75 to-transparent'
          }`}
        />

        <div
          ref={scrollerRef}
          className="w-full overflow-x-auto md:overflow-visible touch-pan-x no-scrollbar py-8"
          style={{ perspective: '1100px' }}
        >
          <div
            className="flex items-center justify-center gap-5 sm:gap-7 w-max md:w-full mx-auto px-4"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {displayTemplates.map((tpl, tplIdx) => {
              const shotCount = tpl.shots || 4;
              const frameW = tpl.customFrameWidth || 180;
              const frameH = tpl.customFrameHeight || 540;
              // Uniform height across all strips so the concave top & bottom arc aligns smoothly
              const previewH = 320;
              const scale = previewH / frameH;
              const previewW = Math.round(frameW * scale);

              const topPx = Math.round((tpl.slotTopOffset ?? 16) * scale);
              const bottomPx = Math.round((tpl.slotBottomOffset ?? 24) * scale);
              const padPx = Math.round((tpl.slotPadding ?? 12) * scale);
              const gapPx = Math.round((tpl.slotGap ?? 8) * scale);
              const radPx = Math.round((tpl.photoRadius ?? 6) * scale);

              // Subtle concave arc with consistent visual spacing
              const mid = (displayTemplates.length - 1) / 2;
              const d = tplIdx - mid;
              const absD = Math.abs(d);
              const rotateY = -d * 8.5;
              const arcScale = 0.94 + absD * 0.032;

              return (
                <motion.div
                  key={`${tpl.id}-${tplIdx}`}
                  initial={{ opacity: 0, y: 24, rotateY: rotateY * 1.1, scale: arcScale * 0.95 }}
                  whileInView={{ opacity: 1, y: 0, rotateY, scale: arcScale }}
                  viewport={{ once: true, amount: 0.15 }}
                  whileHover={{ y: -8, scale: arcScale * 1.03 }}
                  transition={{
                    duration: 0.5,
                    delay: absD * 0.06,
                    ease: [0.22, 1, 0.36, 1]
                  }}
                  onClick={() => onStart(tpl)}
                  style={{ transformStyle: 'preserve-3d', zIndex: Math.round(10 + absD * 2) }}
                  className="flex-shrink-0 flex flex-col items-center cursor-pointer group"
                >
                  <div className="relative transition-transform duration-300 group-hover:drop-shadow-[0_18px_28px_rgba(37,99,235,0.22)]">
                    {/* Authentic Scaled Custom Strip Frame (no background fill) */}
                    <div
                      className="rounded-xl overflow-hidden shadow-xl relative"
                      style={{
                        width: `${previewW}px`,
                        height: `${previewH}px`,
                        backgroundColor: 'transparent'
                      }}
                    >
                      {tpl.customBgImage && (
                        <img
                          src={tpl.customBgImage}
                          alt=""
                          className="absolute inset-0 w-full h-full object-fill pointer-events-none z-0"
                        />
                      )}

                      {/* Photo Slots */}
                      <div
                        className="absolute inset-x-0 flex flex-col z-10"
                        style={{
                          top: `${topPx}px`,
                          bottom: `${bottomPx}px`,
                          paddingLeft: `${padPx}px`,
                          paddingRight: `${padPx}px`,
                          gap: `${gapPx}px`
                        }}
                      >
                        {Array.from({ length: Math.min(shotCount, 4) }).map((_, idx) => {
                          const imgSrc = SAMPLE_SHOTS[(tplIdx * 2 + idx) % SAMPLE_SHOTS.length];
                          return (
                            <div
                              key={idx}
                              className="flex-1 min-h-0 overflow-hidden bg-zinc-900/20"
                              style={{ borderRadius: `${radPx}px` }}
                            >
                              <img src={imgSrc} alt="shot" className="w-full h-full object-cover" />
                            </div>
                          );
                        })}
                      </div>

                      {tpl.customOverlayImage && (
                        <img
                          src={tpl.customOverlayImage}
                          alt=""
                          className="absolute inset-0 w-full h-full object-fill pointer-events-none z-20"
                        />
                      )}
                    </div>
                  </div>

                  <span
                    className={`text-xs font-bold mt-4 text-center transition-colors ${
                      darkMode ? 'text-zinc-200 group-hover:text-white' : 'text-zinc-800 group-hover:text-black'
                    }`}
                  >
                    {tpl.name}
                  </span>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
