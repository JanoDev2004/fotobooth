import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, LayoutGrid, SlidersHorizontal, Download } from 'lucide-react';
import { usePhotoboothStore } from '../../stores/usePhotoboothStore';
import { UNSPLASH_PHOTOS as PHOTOS } from '../../utils/unsplashImages';

const STEPS = [
  {
    step: '01',
    title: 'Choose a layout',
    desc: 'Pick from classic 2, 3, 4, or 6-shot strips, custom frames, and studio print templates.',
    pill: 'Pick a Layout',
    cardTitle: 'Strip Layouts',
    photo: PHOTOS.friends,
    icon: LayoutGrid
  },
  {
    step: '02',
    title: 'Strike a pose',
    desc: 'Shoot solo or invite a friend with Duo Mode using live filters, AR effects, and custom countdowns.',
    pill: 'Solo or Duo',
    cardTitle: 'Live Booth',
    photo: PHOTOS.smile,
    icon: Camera
  },
  {
    step: '03',
    title: 'Customize in Studio',
    desc: 'Style with photo filters, frame colors, 9:16 stage backgrounds, sticker folders, or Fotobooth AI.',
    pill: 'Edit & Style',
    cardTitle: 'Studio Editor',
    photo: PHOTOS.couple,
    icon: SlidersHorizontal
  },
  {
    step: '04',
    title: 'Download or Share',
    desc: 'Export your high-resolution strip or full 9:16 stage card, or save it to the community gallery.',
    pill: 'Instant Export',
    cardTitle: 'Ready to Save',
    photo: PHOTOS.girl1,
    icon: Download
  }
];

const MINI_STRIPS = [
  { tilt: -3, slots: 3 },
  { tilt: 2, slots: 3 },
  { tilt: -2, slots: 3 },
  { tilt: 3, slots: 3 }
];

/**
 * Reference-inspired "How it works" section: centered header, left visual collage,
 * right vertical step list with active indicator bar (no blue fonts or icons).
 */
export default function ProcessSection({ onStart }) {
  const { darkMode } = usePhotoboothStore();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const activeStep = STEPS[activeIndex];

  useEffect(() => {
    if (isPaused) return undefined;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % STEPS.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [isPaused]);

  return (
    <section id="how-it-works" className="w-full max-w-6xl mx-auto px-6">
      {/* Centered Header */}
      <div className="text-center max-w-xl mx-auto mb-14">
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight">
          How it{' '}
          <span className="bg-gradient-to-r from-sky-400 to-blue-600 bg-clip-text text-transparent">
            works
          </span>
        </h2>
        <p
          className={`text-xs sm:text-sm mt-3 leading-relaxed ${
            darkMode ? 'text-zinc-400' : 'text-zinc-600'
          }`}
        >
          No downloads, no sign-ups. Just four quick steps between you and your photo strip.
        </p>
      </div>

      {/* Two-Column Content */}
      <div
        className="grid grid-cols-1 lg:grid-cols-12 items-center gap-12 lg:gap-14"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {/* Left: Photo + Overlapping Floating Mini UI Card (hidden on mobile) */}
        <div className="lg:col-span-6 relative hidden lg:flex justify-start pb-14">
          <div className="relative w-full max-w-md">
            {/* Main Photo */}
            <div
              className={`w-[78%] aspect-[4/4.3] rounded-3xl overflow-hidden shadow-2xl border ${
                darkMode ? 'border-zinc-800 bg-zinc-900' : 'border-zinc-200/80 bg-zinc-100'
              }`}
            >
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeStep.step}
                  src={activeStep.photo}
                  alt={activeStep.title}
                  initial={{ opacity: 0.4, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.4 }}
                  transition={{ duration: 0.3 }}
                  className="w-full h-full object-cover"
                />
              </AnimatePresence>
            </div>

            {/* Floating Pill + Curved Arrow */}
            <div className="absolute top-[36%] right-[6%] sm:right-[4%] z-20 flex items-center gap-1.5">
              <span
                className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold shadow-lg ${
                  darkMode
                    ? 'bg-zinc-100 text-zinc-950'
                    : 'bg-zinc-900 text-white'
                }`}
              >
                {activeStep.pill}
              </span>
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                className={`mt-5 ${darkMode ? 'text-zinc-300' : 'text-zinc-700'}`}
                aria-hidden="true"
              >
                <path
                  d="M4 4C12 4 16 10 16 19M16 19L12 15M16 19L20 15"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* Overlapping Mini UI Preview Card */}
            <div
              className={`absolute -bottom-10 right-0 sm:right-2 w-[62%] rounded-2xl p-4 shadow-2xl border backdrop-blur-md z-10 ${
                darkMode
                  ? 'bg-[#121318]/95 border-zinc-800 text-zinc-100'
                  : 'bg-white/95 border-zinc-200/90 text-zinc-900'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-extrabold tracking-tight">
                  {activeStep.cardTitle}
                </span>
                <span
                  className={`text-[10px] font-mono ${
                    darkMode ? 'text-zinc-500' : 'text-zinc-400'
                  }`}
                >
                  {activeStep.step}/04
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2 py-1">
                {MINI_STRIPS.map((strip, idx) => {
                  const isSelected = idx === activeIndex;
                  return (
                    <motion.button
                      key={idx}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      animate={{
                        y: isSelected ? [-3, -6, -3] : [0, -2, 0],
                        rotate: isSelected ? 0 : strip.tilt,
                        scale: isSelected ? 1.06 : 0.96,
                      }}
                      transition={{
                        y: {
                          repeat: Infinity,
                          duration: 2.6 + idx * 0.3,
                          ease: 'easeInOut',
                        },
                        rotate: { duration: 0.25 },
                        scale: { duration: 0.25 },
                      }}
                      className={`rounded-lg p-1.5 flex flex-col gap-1 border cursor-pointer transition-all ${
                        isSelected
                          ? darkMode
                            ? 'bg-zinc-800 border-zinc-500 shadow-md opacity-100'
                            : 'bg-zinc-100 border-zinc-400 shadow-md opacity-100'
                          : darkMode
                            ? 'bg-zinc-900/85 border-zinc-800 opacity-75 hover:opacity-100'
                            : 'bg-zinc-50 border-zinc-200/80 opacity-75 hover:opacity-100'
                      }`}
                    >
                      {Array.from({ length: strip.slots }).map((_, pIdx) => (
                        <div
                          key={pIdx}
                          className={`aspect-[4/3] w-full rounded-[3px] ${
                            darkMode ? 'bg-zinc-700/70' : 'bg-zinc-200/90'
                          }`}
                        />
                      ))}
                      <div
                        className={`h-1 w-2/3 mx-auto rounded-full mt-0.5 ${
                          darkMode ? 'bg-zinc-700' : 'bg-zinc-300'
                        }`}
                      />
                    </motion.button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => onStart()}
                className="mt-3 w-full py-1.5 rounded-full text-[10px] font-bold transition-all cursor-pointer bg-gradient-to-r from-sky-400 to-blue-600 hover:from-sky-500 hover:to-blue-700 text-white shadow-md shadow-blue-500/25"
              >
                Get Started
              </button>
            </div>
          </div>
        </div>

        {/* Right: Vertical Steps with Left Indicator Bar */}
        <div className="lg:col-span-6 flex flex-col gap-6">
          {STEPS.map((item, idx) => {
            const Icon = item.icon;
            const isActive = idx === activeIndex;

            return (
              <button
                key={item.step}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className="group flex items-stretch gap-5 text-left cursor-pointer focus:outline-none"
              >
                {/* Left Vertical Progress Segment */}
                <div
                  className={`w-[3px] rounded-full transition-colors duration-200 shrink-0 ${
                    isActive
                      ? darkMode
                        ? 'bg-white'
                        : 'bg-zinc-900'
                      : darkMode
                        ? 'bg-zinc-800 group-hover:bg-zinc-700'
                        : 'bg-zinc-200 group-hover:bg-zinc-300'
                  }`}
                />

                {/* Icon Square */}
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border transition-all duration-200 self-center ${
                    isActive
                      ? darkMode
                        ? 'bg-white text-zinc-950 border-white shadow-lg'
                        : 'bg-zinc-900 text-white border-zinc-900 shadow-lg'
                      : darkMode
                        ? 'bg-zinc-900 text-zinc-300 border-zinc-800 group-hover:border-zinc-700'
                        : 'bg-white text-zinc-700 border-zinc-200 group-hover:border-zinc-300 shadow-xs'
                  }`}
                >
                  <Icon className="w-5 h-5 stroke-[1.8]" />
                </div>

                {/* Step Copy */}
                <div className="py-1">
                  <h3
                    className={`text-base sm:text-lg font-extrabold tracking-tight transition-colors ${
                      darkMode ? 'text-zinc-100' : 'text-zinc-900'
                    }`}
                  >
                    {item.title}
                  </h3>
                  <p
                    className={`text-xs sm:text-sm mt-1 leading-relaxed max-w-md ${
                      darkMode ? 'text-zinc-400' : 'text-zinc-600'
                    }`}
                  >
                    {item.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
