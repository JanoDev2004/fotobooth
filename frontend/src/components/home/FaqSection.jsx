import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus } from 'lucide-react';
import { usePhotoboothStore } from '../../stores/usePhotoboothStore';

const FAQS = [
  {
    q: 'How do I use this site?',
    a: 'Simply click "Get Started" or "START", pick your favorite frame layout from our aesthetic collection, allow camera access, and pose! After shooting with our 3-second countdown, customize your frame color and download your strip in pristine 300 DPI resolution.'
  },
  {
    q: 'Can I use this on mobile?',
    a: 'Yes! foto booth works directly inside Safari, Chrome, and any modern mobile browser on iPhone and Android. You can toggle camera mirror mode and use either front or rear cameras.'
  },
  {
    q: 'Where are my photos saved?',
    a: 'Everything is processed privately in your browser. Photos are not uploaded or stored anywhere unless you explicitly tap "Save to Cloud" to generate a Cloudinary link.'
  },
  {
    q: 'Can I print my photo strips?',
    a: 'Yes! Downloaded strips export at 3x ultra-high resolution (300 DPI print quality), perfectly sized for printing on standard 2×6 inch photobooth paper or 4×6 photo card paper.'
  },
  {
    q: 'Is it really completely free?',
    a: '100% free! Unlimited captures, all layouts, custom colors, vintage filters, and AR props are free with zero ads, zero watermarks, and no sign-up required.'
  }
];

/**
 * FAQ accordion section + floating FAQ scroll trigger on the Home Page.
 */
export default function FaqSection() {
  const [openFaq, setOpenFaq] = useState(null);
  const { darkMode } = usePhotoboothStore();

  return (
    <section id="faq" className="w-full max-w-5xl mx-auto px-4">
      <div
        className={`rounded-[36px] md:rounded-[44px] p-6 sm:p-8 md:p-12 border flex flex-col items-center transition-colors duration-300 ${
          darkMode
            ? 'bg-[#121318]/95 border-zinc-800 text-zinc-100 shadow-[0_10px_40px_rgba(0,0,0,0.6)]'
            : 'bg-white border-zinc-200 text-zinc-900 shadow-[0_10px_40px_rgba(0,0,0,0.06)]'
        }`}
      >
        <span className="text-[11px] font-black uppercase tracking-[0.25em] text-blue-500">
          GOT QUESTIONS?
        </span>
        <h2 className="text-3xl md:text-4xl font-extrabold mt-2 tracking-tight">
          FAQ
        </h2>

        <div className="w-full max-w-2xl mt-8 space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;

            return (
              <div
                key={idx}
                className={`rounded-2xl border overflow-hidden transition-all ${
                  darkMode
                    ? 'bg-zinc-900/90 border-zinc-800'
                    : 'bg-zinc-50 border-zinc-200 shadow-sm'
                }`}
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className={`w-full px-5 py-4 flex items-center justify-between text-left text-xs md:text-sm font-bold transition-colors cursor-pointer ${
                    darkMode ? 'text-zinc-200 hover:text-sky-400' : 'text-zinc-900 hover:text-blue-600'
                  }`}
                >
                  <span>{faq.q}</span>
                  <span className="w-6 h-6 rounded-full bg-blue-500/15 text-blue-500 flex items-center justify-center flex-shrink-0 ml-3">
                    {isOpen ? <Minus className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                  </span>
                </button>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className={`px-5 pb-4 text-xs leading-relaxed border-t pt-3 ${
                        darkMode ? 'border-zinc-800 text-zinc-400' : 'border-zinc-200 text-zinc-600'
                      }`}
                    >
                      {faq.a}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
