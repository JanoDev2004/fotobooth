import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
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
