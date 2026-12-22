import React, { useState, useCallback, useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronLeft, Sun, Moon, LayoutGrid, Users } from 'lucide-react';
import CameraView from '../components/CameraView';
import PhotoStripEditor from '../components/PhotoStripEditor';
import { usePhotoboothStore } from '../stores/usePhotoboothStore';

export default function BoothPage() {
  const navigate = useNavigate();
  const {
    currentStep,
    darkMode,
    toggleDarkMode,
    isDraftHydrated,
    hydrateBoothDraft
  } = usePhotoboothStore();

  useEffect(() => {
    hydrateBoothDraft();
  }, [hydrateBoothDraft]);

  const [isDuoModalOpen, setIsDuoModalOpen] = useState(false);
  const [duoBadge, setDuoBadge] = useState({ status: 'idle', roomCode: '' });
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const lastScrollY = useRef(0);
  const themeBtnRef = useRef(null);

  useEffect(() => {
    if (currentStep !== 'camera') {
      setHidden(false);
      return;
    }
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
  }, [currentStep]);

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

  const handleCloseDuoModal = useCallback(() => {
    setIsDuoModalOpen(false);
  }, []);

  const handleDuoStateChange = useCallback((next) => {
    setDuoBadge((prev) =>
      prev.status === next.status && prev.roomCode === next.roomCode ? prev : next
    );
  }, []);

  return (
    <div className="flex-1 flex flex-col min-h-screen relative overflow-x-clip">
      {/* Central Blue Ambient Glow – page-level so it's visible behind all content */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div
          className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[650px] rounded-full blur-[180px] transition-colors duration-500 ${
            darkMode
              ? 'bg-gradient-to-tr from-blue-600/25 via-sky-500/20 to-blue-500/25'
              : 'bg-gradient-to-tr from-sky-400/25 via-blue-400/20 to-sky-300/20'
          }`}
        />
        <div
          className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[350px] rounded-full blur-[100px] transition-colors duration-500 ${
            darkMode ? 'bg-sky-400/15' : 'bg-blue-400/15'
          }`}
        />
      </div>
      {/* Top Fixed Scroll-Aware Header for Camera Step Only */}
      {currentStep === 'camera' && (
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
          <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between text-xs gap-2">
            {/* Left: Minimal Chevron + Home icon-text link */}
            <button
              type="button"
              onClick={() => navigate('/')}
              title="Return to Home"
              className={`inline-flex items-center gap-1 text-sm font-semibold transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-md py-1 pr-1 ${
                darkMode
                  ? 'text-zinc-300 hover:text-white'
                  : 'text-zinc-700 hover:text-zinc-950'
              }`}
            >
              <ChevronLeft className="w-4 h-4 stroke-[2.25]" />
              <span>Home</span>
            </button>

            {/* Right: Layout, Duo & Theme Toggle */}
            <div className="flex items-center gap-2 shrink-0">
              {/* Change Frame Layout */}
              <button
                type="button"
                onClick={() => navigate('/choose-layout')}
                className={`px-3 py-1.5 rounded-full font-bold transition-all flex items-center gap-1.5 cursor-pointer border shrink-0 ${
                  darkMode
                    ? 'bg-zinc-900/90 hover:bg-zinc-800 text-zinc-300 hover:text-sky-400 border-zinc-800'
                    : 'bg-white hover:bg-zinc-100 text-zinc-700 hover:text-blue-600 border-zinc-200 shadow-xs'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                <span className="text-[11px] sm:text-xs">Layout</span>
              </button>

              <button
                type="button"
                onClick={() => setIsDuoModalOpen(true)}
                title="Connect with a friend for Duo mode"
                className={`px-3 py-1.5 rounded-full font-bold transition-all flex items-center gap-1.5 cursor-pointer border ${
                  duoBadge.status === 'connected'
                    ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40'
                    : duoBadge.roomCode
                    ? 'bg-blue-500/15 text-sky-400 border-blue-500/40'
                    : darkMode
                    ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border-zinc-700'
                    : 'bg-white hover:bg-zinc-100 text-zinc-800 border-zinc-200 shadow-xs'
                }`}
              >
                <Users className="w-3.5 h-3.5 text-blue-500" />
                <span>
                  {duoBadge.status === 'connected'
                    ? 'Duo Live'
                    : duoBadge.roomCode
                    ? `Duo: ${duoBadge.roomCode}`
                    : 'Duo'}
                </span>
                {duoBadge.status === 'connected' && (
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                )}
              </button>

              <button
                ref={themeBtnRef}
                type="button"
                onClick={handleThemeToggle}
                title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                aria-label={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer border ${
                  darkMode
                    ? 'bg-zinc-800 hover:bg-zinc-700 text-sky-400 border-zinc-700'
                    : 'bg-white hover:bg-zinc-100 text-zinc-700 border-zinc-200 shadow-xs'
                }`}
              >
                {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </motion.header>
      )}

      {/* Main Flow: CameraView OR single-page PhotoStripEditor */}
      <main
        className={`flex-1 flex flex-col items-center w-full overflow-x-hidden relative z-10 ${
          currentStep === 'camera' ? 'pt-16 pb-4 sm:pb-6' : 'lg:h-screen lg:overflow-hidden'
        }`}
      >
        {!isDraftHydrated ? (
          <div className="flex-1 flex items-center justify-center min-h-[60vh]">
            <div className="w-8 h-8 rounded-full border-3 border-blue-500 border-t-transparent animate-spin" />
          </div>
        ) : currentStep === 'camera' ? (
          <CameraView
            isDuoModalOpen={isDuoModalOpen}
            onCloseDuoModal={handleCloseDuoModal}
            onDuoStateChange={handleDuoStateChange}
          />
        ) : (
          <PhotoStripEditor />
        )}
      </main>
    </div>
  );
}
