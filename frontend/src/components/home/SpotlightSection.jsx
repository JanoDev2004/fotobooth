import React from 'react';
import { usePhotoboothStore } from '../../stores/usePhotoboothStore';
import { UNSPLASH_PHOTOS as PHOTOS } from '../../utils/unsplashImages';

/**
 * "This week's Spotlight" showcase section on the Home Page.
 */
export default function SpotlightSection({ onStart }) {
  const { darkMode } = usePhotoboothStore();

  return (
    <section className="w-full max-w-5xl mx-auto px-4">
      <div
        className={`rounded-[36px] md:rounded-[44px] p-6 md:p-8 border flex flex-col md:flex-row items-center gap-6 md:gap-8 transition-colors duration-300 ${
          darkMode
            ? 'bg-[#121318]/95 border-zinc-800 text-zinc-100 shadow-[0_10px_40px_rgba(0,0,0,0.6)]'
            : 'bg-white border-zinc-200 text-zinc-900 shadow-[0_10px_40px_rgba(0,0,0,0.06)]'
        }`}
      >
        {/* Left: Studio Darkboard Collage Poster */}
        <div className="w-full md:w-1/2 aspect-[16/10] rounded-2xl bg-zinc-950 p-3 shadow-inner relative overflow-hidden flex items-center justify-around border border-zinc-800">
          <span className="absolute top-2 left-1/2 -translate-x-1/2 font-mono uppercase tracking-widest text-sky-400 text-xs font-black">
            ✦ SPOTLIGHT ✦
          </span>
          <div className="w-12 bg-white p-0.5 rounded shadow rotate-[-4deg]">
            <img src={PHOTOS.girl1} alt="pin" className="aspect-[4/3] object-cover rounded-sm" />
            <img src={PHOTOS.girl2} alt="pin" className="aspect-[4/3] object-cover rounded-sm mt-0.5" />
          </div>
          <div className="w-12 bg-[#18181b] border border-blue-500/50 p-0.5 rounded shadow rotate-[2deg]">
            <img src={PHOTOS.couple} alt="pin" className="aspect-[4/3] object-cover rounded-sm" />
            <img src={PHOTOS.smile} alt="pin" className="aspect-[4/3] object-cover rounded-sm mt-0.5" />
          </div>
          <div className="w-12 bg-[#09090b] p-0.5 rounded shadow rotate-[-2deg]">
            <img src={PHOTOS.friends} alt="pin" className="aspect-[4/3] object-cover rounded-sm" />
            <img src={PHOTOS.girl3} alt="pin" className="aspect-[4/3] object-cover rounded-sm mt-0.5" />
          </div>
          <div className="w-12 bg-white p-0.5 rounded shadow rotate-[5deg]">
            <img src={PHOTOS.mirrorSelfie} alt="pin" className="aspect-[4/3] object-cover rounded-sm" />
            <img src={PHOTOS.petals} alt="pin" className="aspect-[4/3] object-cover rounded-sm mt-0.5" />
          </div>
        </div>

        {/* Right: Info Text */}
        <div className="w-full md:w-1/2 flex flex-col items-start">
          <span className="text-[10px] font-black text-blue-500 uppercase tracking-wider">
            SEPT 27 - OCT 3, 2026
          </span>
          <h3 className="text-2xl md:text-3xl font-extrabold mt-1">
            This week's Spotlight
          </h3>
          <p className={`text-xs mt-2 leading-relaxed ${darkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
            Every week we round up our favorite photo strips captured by the community and feature them right here.
          </p>
          <p className="text-xs font-bold text-blue-500 mt-2">
            This week's top pick: @studio_alex
          </p>
          <button
            onClick={() => onStart()}
            className="mt-4 px-5 py-2 rounded-full bg-gradient-to-r from-sky-400 to-blue-600 hover:from-sky-500 hover:to-blue-700 text-white shadow-[0_4px_14px_rgba(37,99,235,0.35)] text-xs font-bold transition-all cursor-pointer"
          >
            View full spotlight →
          </button>
        </div>
      </div>
    </section>
  );
}
