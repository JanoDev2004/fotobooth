import React, { useEffect, useMemo } from 'react';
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

  return (
    <section id="pick-your-vibe" className="w-full max-w-6xl mx-auto px-4">
      <div className="text-center mb-10">
        <span className="text-[11px] font-black uppercase tracking-[0.25em] text-blue-500">
          PICK YOUR VIBE
        </span>
        <h2 className="text-3xl md:text-4xl font-extrabold mt-2 tracking-tight">
          10+ layouts & frames
        </h2>
        <p
          className={`text-xs md:text-sm mt-2 max-w-lg mx-auto leading-relaxed ${
            darkMode ? 'text-zinc-400' : 'text-zinc-600'
          }`}
        >
          From classic strips to filter layouts and seasonal collabs, here's a sneak peek of what's
          waiting for you.
        </p>
      </div>

      {/* Horizontal Row of Authentic Custom Photo Strips */}
      <div className="flex items-center justify-start lg:justify-center gap-5 overflow-x-auto pb-4 pt-3 px-2 scrollbar-none">
        {featuredTemplates.map((tpl, tplIdx) => {
          const shotCount = tpl.shots || 4;
          const frameW = tpl.customFrameWidth || 180;
          const frameH = tpl.customFrameHeight || 540;
          const previewW = 112; // matches w-28
          const scale = previewW / frameW;
          const previewH = Math.round(frameH * scale);

          const topPx = Math.round((tpl.slotTopOffset ?? 16) * scale);
          const bottomPx = Math.round((tpl.slotBottomOffset ?? 24) * scale);
          const padPx = Math.round((tpl.slotPadding ?? 12) * scale);
          const gapPx = Math.round((tpl.slotGap ?? 8) * scale);
          const radPx = Math.round((tpl.photoRadius ?? 6) * scale);

          const isHighlight = tplIdx % 2 === 1;

          return (
            <motion.div
              key={tpl.id}
              whileHover={{ y: -6 }}
              onClick={() => onStart(tpl)}
              className="flex-shrink-0 flex flex-col items-center cursor-pointer group"
            >
              <div
                className={`relative p-2 rounded-2xl border transition-all group-hover:shadow-xl ${
                  darkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200 shadow-md'
                }`}
              >
                <span
                  className={`absolute -top-2.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-wider text-white shadow whitespace-nowrap z-20 ${
                    isHighlight ? 'bg-blue-500' : 'bg-zinc-900 border border-blue-500/70'
                  }`}
                >
                  {tpl.badge || 'CUSTOM FRAME'}
                </span>

                {/* Authentic Scaled Custom Strip Frame */}
                <div
                  className="rounded-lg overflow-hidden shadow-inner relative border border-black/15"
                  style={{
                    width: `${previewW}px`,
                    height: `${previewH}px`,
                    backgroundColor: tpl.frameBg === 'transparent' ? 'transparent' : tpl.frameBg || '#ffffff'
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
                className={`text-xs font-bold mt-3 transition-colors ${
                  darkMode ? 'text-zinc-200 group-hover:text-sky-400' : 'text-zinc-800 group-hover:text-blue-600'
                }`}
              >
                {tpl.name}
              </span>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
