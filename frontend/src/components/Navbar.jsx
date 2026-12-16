import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Camera,
  ChevronUp,
  HelpCircle,
  Megaphone,
  Moon,
  ShieldCheck,
  Sun
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { usePhotoboothStore } from '../stores/usePhotoboothStore';
import { useAuthStore } from '../stores/useAuthStore';

export default function Navbar({ onScrollToSection, onStart }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const containerRef = useRef(null);
  const { darkMode, toggleDarkMode } = usePhotoboothStore();
  const { user, isAdmin } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const closeMenu = () => setMenuOpen(false);

  // Close menu on route change
  useEffect(() => {
    closeMenu();
  }, [location.pathname]);

  // Close menu on outside click or Escape key
  useEffect(() => {
    if (!menuOpen) return;

    const handlePointerDown = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        closeMenu();
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        closeMenu();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const handleFaqClick = () => {
    setMenuOpen(false);
    if (onScrollToSection) {
      onScrollToSection('faq');
    } else if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        const el = document.getElementById('faq');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    } else {
      const el = document.getElementById('faq');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleLogoHomeClick = () => {
    setMenuOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleStartClick = () => {
    setMenuOpen(false);
    if (onStart) {
      onStart();
    } else {
      navigate('/choose-layout');
    }
  };

  const iconBtnBase =
    'group relative w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer active:scale-95';

  const getNavItemClass = (isActive) => {
    if (isActive) {
      return `${iconBtnBase} bg-blue-500/15 text-blue-500 border border-blue-500/35 shadow-sm`;
    }
    return `${iconBtnBase} ${
      darkMode
        ? 'text-zinc-300 hover:bg-zinc-800 hover:text-sky-400'
        : 'text-zinc-700 hover:bg-zinc-100 hover:text-blue-600'
    }`;
  };

  const tooltipClass = `pointer-events-none absolute right-full mr-3 top-1/2 -translate-y-1/2 whitespace-nowrap px-2.5 py-1 rounded-lg text-[11px] font-bold tracking-wide border opacity-0 translate-x-1.5 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150 ${
    darkMode
      ? 'bg-[#181920] border-zinc-700 text-zinc-100 shadow-lg shadow-black/50'
      : 'bg-white border-zinc-200 text-zinc-800 shadow-lg shadow-slate-900/10'
  }`;

  const navVariants = {
    hidden: { opacity: 0, y: 14, scale: 0.92 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: 'spring',
        stiffness: 360,
        damping: 28,
        staggerChildren: 0.045,
        staggerDirection: -1
      }
    },
    exit: {
      opacity: 0,
      y: 12,
      scale: 0.92,
      transition: {
        duration: 0.18,
        staggerChildren: 0.03,
        staggerDirection: 1,
        when: 'afterChildren'
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 12, scale: 0.75 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { type: 'spring', stiffness: 420, damping: 24 }
    },
    exit: {
      opacity: 0,
      y: 8,
      scale: 0.75,
      transition: { duration: 0.12 }
    }
  };

  return (
    <div
      ref={containerRef}
      className="fixed bottom-6 right-6 z-50 flex flex-col items-center gap-3 select-none"
    >
      {/* Upward-opening icon-only navigation stack */}
      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            aria-label="Floating navigation"
            variants={navVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className={`flex flex-col items-center gap-2 p-1.5 rounded-full backdrop-blur-xl border transition-colors ${
              darkMode
                ? 'bg-[#121318]/92 border-zinc-800 shadow-[0_12px_40px_rgba(0,0,0,0.65)]'
                : 'bg-white/95 border-zinc-200/90 shadow-[0_12px_36px_rgba(15,23,42,0.15)]'
            }`}
          >
            {/* Primary CTA: Start Booth */}
            <motion.div variants={itemVariants}>
              <button
                type="button"
                onClick={handleStartClick}
                aria-label="Start Booth"
                className={`${iconBtnBase} bg-gradient-to-r from-sky-400 to-blue-600 hover:from-sky-500 hover:to-blue-700 text-white shadow-lg shadow-blue-500/35 hover:scale-105`}
              >
                <Camera className="w-5 h-5" />
                <span className={tooltipClass}>Start Booth</span>
              </button>
            </motion.div>

            {/* Logo / Home */}
            <motion.div variants={itemVariants}>
              <button
                type="button"
                onClick={handleLogoHomeClick}
                aria-label="Home"
                className={getNavItemClass(location.pathname === '/')}
              >
                <img
                  src="/logos/logo.png"
                  alt="Foto Booth"
                  className={`w-7 h-7 object-contain transition-all duration-300 ${
                    darkMode ? 'invert' : ''
                  }`}
                />
                <span className={tooltipClass}>Home</span>
              </button>
            </motion.div>

            {/* Announcements */}
            <motion.div variants={itemVariants}>
              <Link
                to="/announcements"
                onClick={() => setMenuOpen(false)}
                aria-label="Announcements"
                className={getNavItemClass(location.pathname === '/announcements')}
              >
                <Megaphone className="w-5 h-5" />
                <span className={tooltipClass}>Announcements</span>
              </Link>
            </motion.div>

            {/* Feedback (Question Mark icon & function preserved) */}
            <motion.div variants={itemVariants}>
              <Link
                to="/recommendations"
                onClick={() => setMenuOpen(false)}
                aria-label="Go to Feedback Page"
                className={getNavItemClass(
                  location.pathname === '/recommendations' || location.pathname === '/feedback'
                )}
              >
                <HelpCircle className="w-5 h-5" />
                <span className={tooltipClass}>Feedback</span>
              </Link>
            </motion.div>

            {/* FAQ */}
            <motion.div variants={itemVariants}>
              <button
                type="button"
                onClick={handleFaqClick}
                aria-label="FAQ"
                className={getNavItemClass(false)}
              >
                <BookOpen className="w-5 h-5" />
                <span className={tooltipClass}>FAQ</span>
              </button>
            </motion.div>

            {/* Authenticated Admin Quick Link */}
            {user && isAdmin && (
              <motion.div variants={itemVariants}>
                <Link
                  to="/admin/dashboard"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Admin Dashboard"
                  className={`${iconBtnBase} ${
                    darkMode
                      ? 'bg-blue-500/10 text-sky-400 hover:bg-blue-500/20'
                      : 'bg-sky-50 text-blue-600 hover:bg-sky-100'
                  }`}
                >
                  <ShieldCheck className="w-5 h-5" />
                  <span className={tooltipClass}>Admin</span>
                </Link>
              </motion.div>
            )}

            {/* Dark / Light Mode Toggle */}
            <motion.div variants={itemVariants}>
              <button
                type="button"
                onClick={toggleDarkMode}
                aria-label="Toggle theme mode"
                className={`${iconBtnBase} border ${
                  darkMode
                    ? 'bg-zinc-800/90 hover:bg-zinc-700 text-sky-400 border-zinc-700'
                    : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-800 border-zinc-200'
                }`}
              >
                {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                <span className={tooltipClass}>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
              </button>
            </motion.div>
          </motion.nav>
        )}
      </AnimatePresence>

      {/* Main Floating Trigger: Pumping Circle Chevron (flips up/down while scaling; points down when open) */}
      <motion.button
        type="button"
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-expanded={menuOpen}
        aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        animate={
          !menuOpen
            ? { scale: [1, 1.1, 1] }
            : { scale: 1 }
        }
        transition={
          !menuOpen
            ? { duration: 1.8, repeat: Infinity, repeatDelay: 1.4, ease: 'easeInOut' }
            : { duration: 0.25 }
        }
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.94 }}
        className="group relative w-12 h-12 rounded-full bg-gradient-to-r from-sky-400 to-blue-600 hover:from-sky-500 hover:to-blue-700 text-white shadow-xl shadow-blue-500/35 flex items-center justify-center transition-colors cursor-pointer"
      >
        {!menuOpen && (
          <motion.span
            aria-hidden="true"
            animate={{ scale: [1, 1.45], opacity: [0.45, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 1.4, ease: 'easeOut' }}
            className="pointer-events-none absolute inset-0 rounded-full bg-sky-400/50"
          />
        )}
        <motion.span
          animate={
            !menuOpen
              ? { rotate: [0, 180, 0] }
              : { rotate: 180 }
          }
          transition={
            !menuOpen
              ? { duration: 1.8, repeat: Infinity, repeatDelay: 1.4, ease: 'easeInOut' }
              : { duration: 0.25, ease: 'easeInOut' }
          }
          className="relative flex items-center justify-center"
        >
          <ChevronUp className="w-6 h-6 stroke-[2.5]" />
        </motion.span>
        <span className={tooltipClass}>{menuOpen ? 'Close' : 'Menu'}</span>
      </motion.button>
    </div>
  );
}
