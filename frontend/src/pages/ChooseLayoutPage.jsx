import React, { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronLeft, Moon, Search, Sun, X } from 'lucide-react';
import ChooseLayoutView from '../components/ChooseLayoutView';
import { usePhotoboothStore } from '../stores/usePhotoboothStore';

export default function ChooseLayoutPage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const timer = setTimeout(
      () => setDebouncedSearchQuery(searchQuery),
      searchQuery ? 1000 : 0
    );
    return () => clearTimeout(timer);
  }, [searchQuery]);
  const [scrolled, setScrolled] = useState(false);
  const lastScrollY = useRef(0);
  const themeBtnRef = useRef(null);

  const {
    currentStep,
    setSelectedTemplate,
    setStep,
    capturedPhotos,
    clearCapturedPhotos,
    darkMode,
    toggleDarkMode
  } = usePhotoboothStore();

  // Hide navbar on scroll down, show on scroll up
  useEffect(() => {
    lastScrollY.current = window.scrollY;

    const handleScroll = () => {
      const currentY = window.scrollY;
      setScrolled(currentY > 12);

      if (currentY < 20) {
        setHidden(false);
      } else if (currentY > lastScrollY.current && currentY > 64) {
        setHidden(true);
      } else if (currentY < lastScrollY.current) {
        setHidden(false);
      }

      lastScrollY.current = currentY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleConfirmLayout = (template) => {
    setSelectedTemplate(template);
    if (currentStep === 'camera') {
      if (capturedPhotos.length > 0 && capturedPhotos.length !== (template?.shots || 4)) {
        clearCapturedPhotos();
      }
      setStep('camera');
    } else if (capturedPhotos.length > 0) {
      setStep('editor');
    } else {
      setStep('camera');
    }
    navigate('/booth');
  };

  const handleBack = () => {
    if (capturedPhotos.length > 0) {
      navigate('/booth');
    } else {
      navigate('/');
    }
  };

  const handleThemeToggle = () => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!document.startViewTransition || prefersReducedMotion) {
      toggleDarkMode();
      return;
    }

    const rect = themeBtnRef.current?.getBoundingClientRect();
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth - 36;
    const y = rect ? rect.top + rect.height / 2 : 32;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const transition = document.startViewTransition(() => {
      flushSync(() => {
        toggleDarkMode();
      });
    });

    transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`
          ]
        },
        {
          duration: 550,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)'
        }
      );
    });
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      {/* Fixed Top Navbar: hides on scroll down, reappears on scroll up */}
      <motion.header
        initial={false}
        animate={{ y: hidden ? '-100%' : '0%' }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed top-0 left-0 right-0 z-50 w-full transition-colors duration-300 select-none ${
          scrolled
            ? darkMode
              ? 'bg-[#090a0f]/80 backdrop-blur-xl border-b border-zinc-800/80 shadow-[0_8px_30px_rgba(0,0,0,0.45)]'
              : 'bg-white/85 backdrop-blur-xl border-b border-zinc-200/80 shadow-[0_8px_30px_rgba(15,23,42,0.06)]'
            : 'bg-transparent border-b border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto h-16 px-4 sm:px-6 flex items-center justify-between gap-3 sm:gap-6">
          {/* Left: Minimal Chevron + Home icon-text link */}
          <button
            type="button"
            onClick={handleBack}
            className={`inline-flex items-center gap-1 text-sm font-semibold transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-md py-1 pr-1 ${
              darkMode
                ? 'text-zinc-300 hover:text-white'
                : 'text-zinc-700 hover:text-zinc-950'
            }`}
          >
            <ChevronLeft className="w-4 h-4 stroke-[2.25]" />
            <span>{capturedPhotos.length > 0 ? 'Back to Booth' : 'Home'}</span>
          </button>

          {/* Right: Search Bar + Theme Toggle */}
          <div className="flex items-center gap-2.5 sm:gap-3 flex-1 justify-end min-w-0">
            <div className="relative w-full sm:max-w-xs">
              <Search
                className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${
                  darkMode ? 'text-zinc-500' : 'text-zinc-400'
                }`}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search layouts..."
                aria-label="Search layouts"
                className={`w-full h-9 pl-9 pr-8 rounded-full text-sm transition-colors outline-none border ${
                  darkMode
                    ? 'bg-zinc-900/90 border-zinc-800 text-zinc-100 placeholder:text-zinc-500 focus:border-sky-500/60'
                    : 'bg-white/90 border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:border-blue-500/60 shadow-sm'
                }`}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className={`absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full cursor-pointer transition-colors ${
                    darkMode
                      ? 'text-zinc-400 hover:text-white'
                      : 'text-zinc-400 hover:text-zinc-700'
                  }`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              ref={themeBtnRef}
              type="button"
              onClick={handleThemeToggle}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer border shrink-0 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                darkMode
                  ? 'bg-zinc-900/90 hover:bg-zinc-800 text-sky-400 border-zinc-700/80'
                  : 'bg-white/90 hover:bg-zinc-100 text-zinc-800 border-zinc-200 shadow-sm'
              }`}
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </motion.header>

      {/* Main Choose Layout Component View */}
      <main className="flex-1 flex flex-col justify-center pt-16">
        <ChooseLayoutView
          onConfirmLayout={handleConfirmLayout}
          onBack={handleBack}
          searchQuery={debouncedSearchQuery}
        />
      </main>
    </div>
  );
}
