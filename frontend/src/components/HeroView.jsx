import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Camera } from 'lucide-react';
import { usePhotoboothStore } from '../stores/usePhotoboothStore';
import { useHeroSectionStore } from '../stores/useHeroSectionStore';
import { getUnsplashImage } from '../utils/unsplashImages';

/**
 * Renders only the Hero section (floating strips, logo, tagline, and START CTA).
 */
export default function HeroView({ onStart }) {
  const { darkMode } = usePhotoboothStore();
  const { activeHero, fetchActiveHero } = useHeroSectionStore();

  useEffect(() => {
    fetchActiveHero();
  }, [fetchActiveHero]);

  const leftStrips =
    activeHero?.strips?.filter(
      (s) => s.position === 'left-back' || s.position === 'left-front'
    ) || [];

  const rightStrips =
    activeHero?.strips?.filter(
      (s) => s.position === 'right-front' || s.position === 'right-back'
    ) || [];

  return (
    <section className="w-full min-h-[78vh] flex flex-col items-center justify-center pt-10 pb-8 px-4 relative">
      {/* Ambient Blurred Blue Radial Aura */}
      <div
        className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[540px] h-[340px] rounded-full blur-[120px] pointer-events-none transition-colors duration-500 ${
          darkMode
            ? 'bg-gradient-to-tr from-blue-600/25 via-sky-500/20 to-blue-500/20'
            : 'bg-gradient-to-tr from-sky-400/25 via-blue-400/20 to-sky-300/20'
        }`}
      />

      <div className="max-w-7xl w-full flex flex-col md:flex-row items-center justify-center gap-6 md:gap-8 relative z-10">
        {/* Left Floating Strips (Desktop) */}
        <div className="hidden lg:flex items-center justify-end gap-3 w-72 relative">
          {leftStrips.map((strip, idx) => {
            const isFront = strip.position === 'left-front';
            return (
              <motion.div
                key={strip.id || idx}
                initial={{ opacity: 0, x: -30, rotate: (strip.rotation || -10) - 4 }}
                animate={{ opacity: 1, x: 0, rotate: strip.rotation || (isFront ? -4 : -12) }}
                transition={{ duration: 0.7, delay: isFront ? 0.2 : 0.1 }}
                whileHover={{ scale: 1.03, zIndex: 30 }}
                className={`${
                  isFront ? 'w-32 shadow-2xl z-20 -ml-6 mt-10' : 'w-28 shadow-xl z-10'
                } p-1.5 rounded-lg flex flex-col gap-1.5 cursor-pointer border relative transition-all`}
                style={{
                  backgroundColor: strip.frameBg || '#ffffff',
                  borderColor: strip.frameBorder || '#e4e4e7'
                }}
              >
                {(strip.photos || []).map((photoUrl, pIdx) => (
                  <div
                    key={pIdx}
                    className={`${
                      strip.layout === 'round'
                        ? 'aspect-square rounded-full'
                        : 'aspect-[4/3] rounded'
                    } overflow-hidden bg-slate-100`}
                  >
                    <img
                      src={getUnsplashImage(photoUrl)}
                      alt="shot"
                      className={`w-full h-full object-cover ${
                        strip.isGrayscale ? 'grayscale' : ''
                      }`}
                    />
                  </div>
                ))}
                <div
                  className="py-1.5 text-center font-mono text-[8px] font-bold tracking-widest uppercase truncate"
                  style={{ color: strip.textColor || '#18181b' }}
                >
                  {(strip.bottomText || 'foto booth').replace(/[\u{1F300}-\u{1FAFF}\u26A1\u2728]/gu, '').trim()}
                </div>
                {strip.badgeText && strip.badgeText.replace(/[\u{1F300}-\u{1FAFF}\u26A1\u2728]/gu, '').trim() && (
                  <div
                    className={`absolute -top-2 -right-2 text-[9px] font-black px-2 py-0.5 rounded-full shadow-lg border ${
                      strip.badgeColor || 'bg-zinc-950 text-white border-blue-500/40'
                    }`}
                  >
                    {strip.badgeText.replace(/[\u{1F300}-\u{1FAFF}\u26A1\u2728]/gu, '').trim()}
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Center Hero Branding */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col items-center text-center max-w-md px-2 py-4 z-20"
        >
          <div
            className={`inline-flex items-center gap-3 text-[11px] font-mono tracking-[0.3em] font-bold mb-2 uppercase ${
              darkMode ? 'text-zinc-400' : 'text-zinc-500'
            }`}
          >
            <span>{activeHero?.estText || 'EST'}</span>
            <span className={`w-1 h-1 rounded-full ${darkMode ? 'bg-zinc-600' : 'bg-zinc-400'}`} />
            <span>{activeHero?.estYear || '2026'}</span>
          </div>

          <img
            src={activeHero?.logoUrl || '/logos/logo.png'}
            alt="foto booth"
            className={`w-64 sm:w-80 md:w-[400px] h-auto object-contain transition-all duration-300 ${
              darkMode
                ? 'invert drop-shadow-[0_0_20px_rgba(255,255,255,0.22)]'
                : 'drop-shadow-sm'
            }`}
          />

          <p
            className={`mt-5 text-sm sm:text-base leading-relaxed font-medium max-w-sm whitespace-pre-line ${
              darkMode ? 'text-zinc-300' : 'text-zinc-600'
            }`}
          >
            {activeHero?.description || 'Capture the moment, cherish the magic,\nrelive the love'}
          </p>

          <motion.button
            whileHover={{ scale: 1.04, y: -1 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => onStart()}
            className="mt-8 bg-gradient-to-r from-sky-400 to-blue-600 hover:from-sky-500 hover:to-blue-700 text-white font-black text-sm tracking-[0.2em] px-9 py-4 rounded-full shadow-[0_8px_30px_rgba(37,99,235,0.42)] hover:shadow-[0_12px_36px_rgba(37,99,235,0.58)] flex items-center gap-3 transition-all cursor-pointer group"
          >
            <span>{activeHero?.ctaText || 'START'}</span>
            <Camera className="w-4 h-4 fill-white/20 stroke-white stroke-[2]" />
          </motion.button>

          <span className={`mt-4 text-[11px] font-medium tracking-wide ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
            Free forever • No sign-up • 300 DPI print ready
          </span>
        </motion.div>

        {/* Right Floating Strips (Desktop) */}
        <div className="hidden lg:flex items-center justify-start gap-3 w-72 relative">
          {rightStrips.map((strip, idx) => {
            const isFront = strip.position === 'right-front';
            return (
              <motion.div
                key={strip.id || idx}
                initial={{ opacity: 0, x: 30, rotate: (strip.rotation || 10) + 4 }}
                animate={{ opacity: 1, x: 0, rotate: strip.rotation || (isFront ? 8 : 15) }}
                transition={{ duration: 0.7, delay: isFront ? 0.15 : 0.25 }}
                whileHover={{ scale: 1.03, zIndex: 30 }}
                className={`${
                  isFront ? 'w-32 shadow-2xl z-20 mt-8' : 'w-28 shadow-xl z-10 -ml-4 -mt-6'
                } p-2 rounded-lg flex flex-col gap-2 cursor-pointer border relative transition-all`}
                style={{
                  backgroundColor: strip.frameBg || '#09090b',
                  borderColor: strip.frameBorder || '#27272a'
                }}
              >
                {(strip.photos || []).map((photoUrl, pIdx) => (
                  <div
                    key={pIdx}
                    className={`${
                      strip.layout === 'round'
                        ? 'aspect-square rounded-full border border-zinc-800'
                        : 'aspect-[4/3] rounded'
                    } overflow-hidden bg-zinc-900`}
                  >
                    <img
                      src={getUnsplashImage(photoUrl)}
                      alt="shot"
                      className={`w-full h-full object-cover ${
                        strip.isGrayscale ? 'grayscale' : ''
                      }`}
                    />
                  </div>
                ))}
                <div
                  className="py-2 text-center text-[9px] font-bold"
                  style={{ color: strip.textColor || '#38bdf8' }}
                >
                  <span>{(strip.bottomText || 'foto booth').replace(/[\u{1F300}-\u{1FAFF}\u26A1\u2728]/gu, '').trim()}</span>
                </div>
                {strip.badgeText && strip.badgeText.replace(/[\u{1F300}-\u{1FAFF}\u26A1\u2728]/gu, '').trim() && (
                  <div
                    className={`absolute right-[-10px] top-1/2 -translate-y-1/2 flex items-center justify-center p-1 rounded-full text-[10px] font-black shadow-lg ${
                      strip.badgeColor || 'bg-blue-500 text-white'
                    }`}
                  >
                    <span>{strip.badgeText.replace(/[\u{1F300}-\u{1FAFF}\u26A1\u2728]/gu, '').trim()}</span>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      <div className="h-2" />
    </section>
  );
}
