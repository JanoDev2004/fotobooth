import React from 'react';
import { motion } from 'framer-motion';
import { Camera, LayoutGrid, SlidersHorizontal, Download } from 'lucide-react';
import { usePhotoboothStore } from '../../stores/usePhotoboothStore';

const STEPS = [
  {
    step: 'STEP 1',
    title: 'Choose a layout',
    desc: "Pick from strips, filters, and special collabs. There's a lot to choose from.",
    icon: LayoutGrid
  },
  {
    step: 'STEP 2',
    title: 'Strike a pose',
    desc: 'Allow camera access and pose for each shot with a 3-second countdown.',
    icon: Camera
  },
  {
    step: 'STEP 3',
    title: 'Customize',
    desc: 'Adjust frame colors, add stickers, doodle, or overlay the date. Make it yours.',
    icon: SlidersHorizontal
  },
  {
    step: 'STEP 4',
    title: 'Download',
    desc: 'Save your high-resolution strip instantly. Nothing is ever uploaded or stored.',
    icon: Download
  }
];

/**
 * 4-step "How it works" section on the Home Page.
 */
export default function ProcessSection({ onStart }) {
  const { darkMode } = usePhotoboothStore();

  return (
    <section id="how-it-works" className="w-full max-w-5xl mx-auto px-4">
      <div
        className={`rounded-[36px] md:rounded-[44px] p-6 sm:p-8 md:p-12 border flex flex-col items-center text-center transition-colors duration-300 ${
          darkMode
            ? 'bg-[#121318]/95 border-zinc-800 text-zinc-100 shadow-[0_10px_40px_rgba(0,0,0,0.6)]'
            : 'bg-white border-zinc-200 text-zinc-900 shadow-[0_10px_40px_rgba(0,0,0,0.06)]'
        }`}
      >
        <span className="text-[11px] font-black uppercase tracking-[0.25em] text-blue-500">
          THE PROCESS
        </span>
        <h2 className="text-3xl md:text-4xl font-extrabold mt-2 tracking-tight">
          How it works
        </h2>
        <p
          className={`text-xs md:text-sm mt-2 max-w-lg leading-relaxed ${
            darkMode ? 'text-zinc-400' : 'text-zinc-600'
          }`}
        >
          No downloads, no sign-ups. Just four quick steps between you and your photo strip.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 w-full mt-10">
          {STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className={`rounded-3xl p-5 border transition-all flex flex-col items-center text-center ${
                  darkMode
                    ? 'bg-zinc-900/80 border-zinc-800 hover:border-zinc-700'
                    : 'bg-zinc-50 border-zinc-200 hover:border-zinc-300 shadow-sm'
                }`}
              >
                <div className="w-14 h-14 rounded-full bg-blue-500/15 text-blue-500 flex items-center justify-center mb-4 border border-blue-500/30">
                  <Icon className="w-6 h-6 stroke-[1.8]" />
                </div>
                <span className="text-[10px] font-black uppercase tracking-wider text-blue-500 mb-1">
                  {item.step}
                </span>
                <h3 className="text-sm md:text-base font-bold">{item.title}</h3>
                <p className={`text-[11px] md:text-xs mt-2 leading-relaxed ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onStart()}
          className="mt-8 bg-gradient-to-r from-sky-400 to-blue-600 hover:from-sky-500 hover:to-blue-700 text-white font-black text-xs md:text-sm tracking-wide px-7 py-3 rounded-full shadow-[0_6px_20px_rgba(37,99,235,0.45)] flex items-center gap-2 transition-all cursor-pointer"
        >
          <span>Get Started</span>
          <Camera className="w-4 h-4 fill-white/20 stroke-white stroke-[2]" />
        </motion.button>
      </div>
    </section>
  );
}
