import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Camera, ChevronLeft, ChevronRight } from 'lucide-react';
import { usePhotoboothStore } from '../stores/usePhotoboothStore';
import { useHeroSectionStore } from '../stores/useHeroSectionStore';
import { useHeroSlideStore } from '../stores/useHeroSlideStore';

/* ---------- gallery data (files live in frontend/public/pinterest images/) ---------- */

const IMG_DIR = '/pinterest images/';
const SLIDE_MS = 6000; // time each photo stays in focus
const FLASH_ON_START = true; // white camera-flash blink when START is pressed

// Edit titles / captions freely. Titles are based on the file names.
const SLIDES = [
  { file: 'photobooth.jpg', title: 'Photobooth', caption: 'Strike a pose' },
  { file: 'smile!.jpg', title: 'Smile!', caption: 'Say cheese' },
  { file: 'My life my wife.jpg', title: 'My life, my wife', caption: 'Moments worth keeping' },
  { file: 'Ryeji.jpg', title: 'Ryeji', caption: 'Framed forever' },
  { file: 'spongebob.jpg', title: 'Spongebob', caption: 'Fun for everyone' },
  { file: 'download.jpg', title: 'Memories', caption: 'Print them, share them' },
].map((s) => ({ ...s, src: encodeURI(IMG_DIR + s.file) }));

const M = SLIDES.length;
// Repeat the list so there are always hidden cards on both sides (seamless looping).
const LOOP = Array.from({ length: M * Math.ceil(10 / M) }, (_, i) => SLIDES[i % M]);
const N = LOOP.length;

const EASE = [0.22, 1, 0.36, 1];

const mod = (a, n) => ((a % n) + n) % n;

// Coverflow pose for a card at signed distance d from the centre.
// Flip the sign of rotateY if you prefer the cards to tilt the other way.
const pose = (d) => {
  const a = Math.abs(d);
  const s = Math.sign(d);
  return {
    x: `${s * (a === 0 ? 0 : a === 1 ? 64 : 104 + (a - 2) * 30)}%`,
    rotateY: a === 0 ? 0 : -s * 42,
    scale: Math.max(0.7, 1 - a * 0.15),
    opacity: a > 2 ? 0 : 1,
  };
};

/* ---------- hero ---------- */

export default function HeroView({ onStart }) {
  const { darkMode } = usePhotoboothStore();
  const { activeHero, fetchActiveHero } = useHeroSectionStore();
  const { publicSlides, fetchPublicHeroSlides } = useHeroSlideStore();
  const reduce = useReducedMotion();

  const slides = useMemo(() => {
    const communitySlides = (publicSlides || []).map((s) => ({
      file: s._id,
      src: s.imageUrl,
      title: s.title || 'Community Shot',
      caption: s.caption || 'Captured on Foto Booth',
    }));
    return communitySlides.length > 0 ? [...communitySlides, ...SLIDES] : SLIDES;
  }, [publicSlides]);

  const loopSlides = useMemo(() => {
    const m = slides.length;
    return Array.from({ length: m * Math.ceil(10 / m) }, (_, i) => slides[i % m]);
  }, [slides]);
  const totalLoop = loopSlides.length;

  const [index, setIndex] = useState(0);
  const [hold, setHold] = useState(false); // pointer is over the stage
  const [focusHold, setFocusHold] = useState(false); // keyboard focus is inside
  const [flash, setFlash] = useState(false);
  const timer = useRef();

  useEffect(() => {
    fetchActiveHero();
    fetchPublicHeroSlides();
  }, [fetchActiveHero, fetchPublicHeroSlides]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const go = useCallback((delta) => setIndex((i) => mod(i + delta, totalLoop)), [totalLoop]);
  const next = useCallback(() => go(1), [go]);

  const running = !reduce && !hold && !focusHold;

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(next, SLIDE_MS);
    return () => clearInterval(id);
  }, [running, next]);

  const handleStart = () => {
    if (reduce || !FLASH_ON_START) return onStart?.();
    setFlash(true);
    timer.current = setTimeout(() => onStart?.(), 120);
  };

  const body = darkMode ? 'text-zinc-300' : 'text-zinc-700';

  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[100svh] w-full flex-col items-center justify-center overflow-hidden px-4 pb-8 pt-20 sm:px-8"
    >
      {/* Top Studio Key Light (neutral, theme-aware) */}
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-x-0 top-0 -z-10 h-[640px] transition-opacity duration-500 ${
          darkMode
            ? 'bg-[radial-gradient(ellipse_80%_65%_at_50%_-12%,rgba(255,255,255,0.22),rgba(255,255,255,0.08)_42%,transparent_76%)]'
            : 'bg-[radial-gradient(ellipse_80%_65%_at_50%_-12%,rgba(0,0,0,0.16),rgba(0,0,0,0.06)_45%,transparent_76%)]'
        }`}
      />
      <div
        aria-hidden
        className={`pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 -z-10 h-72 w-[min(92vw,720px)] rounded-full blur-[90px] transition-colors duration-500 ${
          darkMode ? 'bg-white/15' : 'bg-black/12'
        }`}
      />

      {/* Tagline */}
      <header className="flex flex-col items-center text-center">
        <p
          id="hero-title"
          className={`max-w-lg whitespace-pre-line text-base font-medium leading-relaxed [text-wrap:balance] sm:text-lg ${body}`}
        >
          {activeHero?.description &&
          activeHero.description !== 'Capture the moment, cherish the magic,\nrelive the love'
            ? activeHero.description
            : 'Moments captured and shared by our community.\nCreate your own photostrip and save it to be featured here.'}
        </p>
      </header>

      <div
        className="mt-5 w-full max-w-4xl"
        onFocus={(e) => e.target.matches(':focus-visible') && setFocusHold(true)}
        onBlur={() => setFocusHold(false)}
      >
        {/* Coverflow stage */}
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Photo booth gallery"
          aria-live={running ? 'off' : 'polite'}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') go(-1);
            if (e.key === 'ArrowRight') go(1);
          }}
          onMouseEnter={() => setHold(true)}
          onMouseLeave={() => setHold(false)}
          className="relative h-[22.5rem] w-full rounded-3xl outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 sm:h-[25rem] lg:h-[26.5rem]"
        >
          <motion.div
            onPanEnd={(_, info) => {
              const { x, y } = info.offset;
              if (Math.abs(x) > 60 && Math.abs(x) > Math.abs(y)) go(x < 0 ? 1 : -1);
            }}
            className="grid h-full w-full place-items-center"
            style={{ perspective: 1400, touchAction: 'pan-y' }}
          >
            {loopSlides.map((slide, i) => {
              const d = mod(i - index + totalLoop / 2, totalLoop) - totalLoop / 2;
              const a = Math.abs(d);
              const center = a === 0;
              return (
                <motion.div
                  key={i}
                  aria-hidden={!center}
                  initial={reduce ? false : { x: '0%', rotateY: 0, scale: 0.6, opacity: 0 }}
                  animate={pose(d)}
                  transition={{ duration: reduce ? 0 : 0.8, ease: EASE }}
                  onClick={() => !center && a <= 2 && go(d)}
                  style={{ zIndex: 20 - Math.min(a, 12), pointerEvents: a > 2 ? 'none' : 'auto' }}
                  className={`relative col-start-1 row-start-1 aspect-[9/14] w-[min(56vw,13.5rem)] overflow-hidden rounded-2xl bg-zinc-800 ring-1 ring-white/10 sm:w-60 lg:w-64 ${center ? 'shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7)]' : 'cursor-pointer shadow-xl'
                    }`}
                >
                  <img
                    src={slide.src}
                    alt={center ? `${slide.title} — sample photo booth shot` : ''}
                    draggable={false}
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                  <motion.span
                    aria-hidden
                    animate={{ opacity: center ? 0 : 0.5 }}
                    transition={{ duration: reduce ? 0 : 0.6 }}
                    className="absolute inset-0 bg-black"
                  />
                  <motion.div
                    animate={{ opacity: center ? 1 : 0 }}
                    transition={{ duration: reduce ? 0 : 0.5, delay: center && !reduce ? 0.35 : 0 }}
                    className="absolute inset-0 flex flex-col justify-end text-left text-white"
                  >
                    <div className="bg-gradient-to-t from-black/85 via-black/45 to-transparent px-5 pb-6 pt-24">
                      <p className="text-xl font-extrabold uppercase leading-tight tracking-wide lg:text-2xl">{slide.title}</p>
                      <span aria-hidden className="my-2.5 block h-px w-10 bg-white/80" />
                      <p className="text-xs text-white/80">{slide.caption}</p>
                    </div>
                  </motion.div>
                </motion.div>
              );
            })}
          </motion.div>

          {[-1, 1].map((dir) => (
            <button
              key={dir}
              type="button"
              onClick={() => go(dir)}
              aria-label={dir < 0 ? 'Previous photo' : 'Next photo'}
              className={`absolute top-1/2 z-30 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-black/40 text-white ring-1 ring-white/20 backdrop-blur transition hover:bg-black/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 ${dir < 0 ? 'left-0 sm:left-2' : 'right-0 sm:right-2'
                }`}
            >
              {dir < 0 ? <ChevronLeft aria-hidden className="h-5 w-5" /> : <ChevronRight aria-hidden className="h-5 w-5" />}
            </button>
          ))}
        </div>

        {/* Controls: centered START */}
        <div className="mt-6 flex w-full justify-center">
          <div className="relative">
            {!reduce && (
              <motion.span
                aria-hidden
                className="pointer-events-none absolute inset-0 rounded-full bg-blue-500/40"
                animate={{ scale: [1, 1.2], opacity: [0.5, 0] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: 'easeOut', repeatDelay: 0.8 }}
              />
            )}
            <motion.button
              type="button"
              onClick={handleStart}
              whileHover={reduce ? undefined : { y: -2 }}
              whileTap={reduce ? undefined : { scale: 0.97 }}
              className="group relative z-10 inline-flex h-14 cursor-pointer items-center gap-4 overflow-hidden rounded-full bg-gradient-to-b from-blue-500 to-blue-700 pl-8 pr-2 text-base font-bold tracking-wide text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_10px_30px_-8px_rgba(37,99,235,0.6)] transition-shadow duration-300 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_16px_40px_-8px_rgba(37,99,235,0.75)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
            >
              <span className="relative z-10">{activeHero?.ctaText || 'START'}</span>
              <span className="relative z-10 grid h-10 w-10 place-items-center rounded-full bg-white/20 ring-1 ring-inset ring-white/30 transition-transform duration-500 group-hover:rotate-12 group-hover:scale-105">
                <Camera aria-hidden className="h-[18px] w-[18px]" strokeWidth={2.25} />
              </span>
              <span
                aria-hidden
                className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[460%] motion-reduce:hidden"
              />
            </motion.button>
          </div>
        </div>
      </div>

      {/* Camera-flash blink on START */}
      {flash && (
        <motion.div
          aria-hidden
          className="pointer-events-none fixed inset-0 z-[100] bg-white"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.75, 0] }}
          transition={{ duration: 0.5, times: [0, 0.2, 1] }}
          onAnimationComplete={() => setFlash(false)}
        />
      )}
    </section>
  );
}