import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { usePhotoboothStore } from '../../stores/usePhotoboothStore';

const FAQS = [
  {
    q: 'How do I use this site?',
    a: 'Click "START" or "Get Started", pick a 2, 3, 4, or 6-shot layout, allow camera access, and pose with your chosen countdown timer. Afterward, customize everything in the Studio Editor—filters, frame colors, 9:16 stage backgrounds, stickers, or Fotobooth AI—and export instantly.'
  },
  {
    q: 'Can I use this on mobile or shoot with a friend?',
    a: 'Yes! foto booth works directly in Safari, Chrome, and modern mobile browsers on iPhone and Android with front/rear camera and mirror toggles. You can also use Duo Mode to connect two devices in real time and take photos together.'
  },
  {
    q: 'Where are my photos saved?',
    a: 'Everything is processed privately in your browser. Your photos are never uploaded or stored unless you explicitly choose to save your finished strip to the community gallery.'
  },
  {
    q: 'Can I print or share my photo strips?',
    a: 'Yes! You can download just your photostrip in crisp high resolution for printing on 2×6 or 4×6 photo paper, or export the full 9:16 stage card ready for Stories, Reels, and wallpapers.'
  },
  {
    q: 'Is it really completely free?',
    a: '100% free! Unlimited captures, all layouts, live filters, AR effects, sticker folders, stage backgrounds, and Fotobooth AI are included with zero watermarks and no sign-up required.'
  }
];

/**
 * Open editorial FAQ accordion section with Chevron icons (no outer container).
 */
export default function FaqSection() {
  const [openFaq, setOpenFaq] = useState(null);
  const { darkMode } = usePhotoboothStore();

  return (
    <section id="faq" className="w-full max-w-6xl mx-auto px-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        <div className="lg:col-span-4">
          <span
            className={`text-[11px] font-black uppercase tracking-[0.28em] ${
              darkMode ? 'text-zinc-400' : 'text-zinc-500'
            }`}
          >
            GOT QUESTIONS?
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black mt-2 tracking-tight">
            FAQ
          </h2>
          <p
            className={`text-xs sm:text-sm mt-3 leading-relaxed ${
              darkMode ? 'text-zinc-400' : 'text-zinc-600'
            }`}
          >
            Quick answers about privacy, mobile camera support, print quality, and pricing.
          </p>
        </div>

        <div
          className={`lg:col-span-8 divide-y border-y ${
            darkMode ? 'divide-zinc-800 border-zinc-800' : 'divide-zinc-200 border-zinc-200'
          }`}
        >
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;

            return (
              <div key={idx} className="overflow-hidden">
                <button
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className={`w-full py-5 flex items-center justify-between gap-4 text-left text-sm md:text-base font-bold transition-colors cursor-pointer ${
                    darkMode ? 'text-zinc-100 hover:text-white' : 'text-zinc-900 hover:text-black'
                  }`}
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-5 h-5 shrink-0 transition-transform duration-200 ${
                      darkMode ? 'text-zinc-300' : 'text-zinc-700'
                    } ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      className={`pb-5 text-xs sm:text-sm leading-relaxed ${
                        darkMode ? 'text-zinc-400' : 'text-zinc-600'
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
