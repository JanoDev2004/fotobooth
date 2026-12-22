import React, { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Camera, Menu, Moon, ShieldCheck, Sun, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { usePhotoboothStore } from '../stores/usePhotoboothStore';
import { useAuthStore } from '../stores/useAuthStore';

export default function Navbar({ onScrollToSection, onStart }) {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const lastScrollY = useRef(0);
  const themeBtnRef = useRef(null);

  const { darkMode, toggleDarkMode } = usePhotoboothStore();
  const { user, isAdmin } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // Hide on scroll down, show on scroll up
  useEffect(() => {
    lastScrollY.current = window.scrollY;

    const handleScroll = () => {
      const currentY = window.scrollY;
      setScrolled(currentY > 12);

      if (mobileOpen) {
        setHidden(false);
        lastScrollY.current = currentY;
        return;
      }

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
  }, [mobileOpen]);

  const scrollToHomeSection = (sectionId) => {
    setMobileOpen(false);
    if (sectionId === 'faq' && onScrollToSection) {
      onScrollToSection('faq');
      return;
    }

    const scrollTarget = () => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    };

    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(scrollTarget, 180);
    } else {
      scrollTarget();
    }
  };

  const handleLogoClick = () => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleStartClick = () => {
    setMobileOpen(false);
    if (onStart) {
      onStart();
    } else {
      navigate('/choose-layout');
    }
  };

  // Circular theme reveal expanding from the top-right theme button across the entire page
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

  const navLinks = [
    {
      label: 'About',
      type: 'section',
      target: 'how-it-works',
      isActive: false
    },
    {
      label: 'Updates',
      type: 'route',
      to: '/announcements',
      isActive: location.pathname === '/announcements'
    },
    {
      label: 'Feedbacks',
      type: 'route',
      to: '/recommendations',
      isActive:
        location.pathname === '/recommendations' || location.pathname === '/feedback'
    },
    {
      label: 'FAQ',
      type: 'section',
      target: 'faq',
      isActive: false
    },
    {
      label: 'Contacts',
      type: 'route',
      to: '/contact',
      isActive: location.pathname === '/contact' || location.pathname === '/contacts'
    }
  ];

  const linkBaseClass = (isActive) =>
    `px-3 py-1.5 rounded-full text-sm font-medium transition-colors cursor-pointer ${
      isActive
        ? darkMode
          ? 'text-sky-400 bg-sky-500/10'
          : 'text-blue-600 bg-blue-500/10'
        : darkMode
          ? 'text-zinc-300 hover:text-white hover:bg-white/5'
          : 'text-zinc-700 hover:text-zinc-950 hover:bg-zinc-900/5'
    }`;

  return (
    <motion.header
      initial={false}
      animate={{ y: hidden ? '-100%' : '0%' }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed top-0 left-0 right-0 z-50 w-full transition-colors duration-300 select-none ${
        scrolled || mobileOpen
          ? darkMode
            ? 'bg-[#090a0f]/80 backdrop-blur-xl border-b border-zinc-800/80 shadow-[0_8px_30px_rgba(0,0,0,0.45)]'
            : 'bg-white/85 backdrop-blur-xl border-b border-zinc-200/80 shadow-[0_8px_30px_rgba(15,23,42,0.06)]'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto h-16 px-4 sm:px-6 flex items-center justify-between gap-4">
        {/* Brand: Camera-man dog icon + real HTML "FOTO BOOTH" text matching logo typography */}
        <button
          type="button"
          onClick={handleLogoClick}
          aria-label="Foto Booth Home"
          className="flex items-center gap-2.5 cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-lg py-1 pr-2"
        >
          <img
            src="/logos/logo-icon.png"
            alt=""
            aria-hidden="true"
            className={`h-9 w-auto object-contain transition-transform duration-300 group-hover:scale-105 ${
              darkMode ? 'invert' : ''
            }`}
          />
          <span
            className={`flex flex-col items-start leading-none transition-colors ${
              darkMode ? 'text-white' : 'text-zinc-950'
            }`}
          >
            <span
              className="text-[18px] sm:text-[20px] font-extrabold tracking-[0.04em] uppercase leading-[0.95]"
              style={{ fontFamily: "'Playfair Display', Georgia, 'Times New Roman', serif" }}
            >
              FOTO
            </span>
            <span className="text-[8.5px] sm:text-[9.5px] font-light tracking-[0.42em] uppercase opacity-80 mt-0.5 pl-[1px]">
              BOOTH
            </span>
          </span>
        </button>

        {/* Desktop Nav Links */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-1 lg:gap-2">
          {navLinks.map((item) =>
            item.type === 'route' ? (
              <Link
                key={item.label}
                to={item.to}
                className={linkBaseClass(item.isActive)}
              >
                {item.label}
              </Link>
            ) : (
              <button
                key={item.label}
                type="button"
                onClick={() => scrollToHomeSection(item.target)}
                className={linkBaseClass(item.isActive)}
              >
                {item.label}
              </button>
            )
          )}

          {user && isAdmin && (
            <Link
              to="/admin/dashboard"
              className={`ml-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                darkMode
                  ? 'bg-blue-500/15 text-sky-400 hover:bg-blue-500/25'
                  : 'bg-sky-50 text-blue-600 hover:bg-sky-100'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Admin
            </Link>
          )}
        </nav>

        {/* Right Actions: Start CTA (shining shading effect) + Top-Right Theme Toggle + Mobile Menu */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={handleStartClick}
            className="group relative z-10 inline-flex h-10 cursor-pointer items-center gap-2.5 overflow-hidden rounded-full bg-gradient-to-b from-blue-500 to-blue-700 pl-4 pr-1.5 text-sm font-bold tracking-wide text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_8px_22px_-6px_rgba(37,99,235,0.6)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_12px_28px_-6px_rgba(37,99,235,0.8)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
          >
            <span className="relative z-10">Start</span>
            <span className="relative z-10 grid h-7 w-7 place-items-center rounded-full bg-white/20 ring-1 ring-inset ring-white/30 transition-transform duration-500 group-hover:rotate-12 group-hover:scale-105">
              <Camera aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2.25} />
            </span>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[460%] motion-reduce:hidden"
            />
          </button>

          <button
            ref={themeBtnRef}
            type="button"
            onClick={handleThemeToggle}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            className={`w-10 h-10 rounded-full flex items-center justify-center border transition-colors cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
              darkMode
                ? 'bg-zinc-900/90 hover:bg-zinc-800 text-sky-400 border-zinc-700/80'
                : 'bg-white/90 hover:bg-zinc-100 text-zinc-800 border-zinc-200'
            }`}
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className={`md:hidden w-10 h-10 rounded-full flex items-center justify-center border transition-colors cursor-pointer ${
              darkMode
                ? 'bg-zinc-900/90 hover:bg-zinc-800 text-zinc-200 border-zinc-700/80'
                : 'bg-white/90 hover:bg-zinc-100 text-zinc-800 border-zinc-200'
            }`}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            aria-label="Mobile navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className={`md:hidden overflow-hidden border-t ${
              darkMode
                ? 'bg-[#090a0f]/95 border-zinc-800/80'
                : 'bg-white/95 border-zinc-200/80'
            }`}
          >
            <div className="px-4 py-3 flex flex-col gap-1">
              {navLinks.map((item) =>
                item.type === 'route' ? (
                  <Link
                    key={item.label}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={`px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      item.isActive
                        ? darkMode
                          ? 'bg-sky-500/15 text-sky-400'
                          : 'bg-blue-500/10 text-blue-600'
                        : darkMode
                          ? 'text-zinc-200 hover:bg-white/5'
                          : 'text-zinc-800 hover:bg-zinc-100'
                    }`}
                  >
                    {item.label}
                  </Link>
                ) : (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => scrollToHomeSection(item.target)}
                    className={`text-left px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                      darkMode
                        ? 'text-zinc-200 hover:bg-white/5'
                        : 'text-zinc-800 hover:bg-zinc-100'
                    }`}
                  >
                    {item.label}
                  </button>
                )
              )}

              {user && isAdmin && (
                <Link
                  to="/admin/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className={`mt-1 inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                    darkMode
                      ? 'bg-blue-500/15 text-sky-400'
                      : 'bg-sky-50 text-blue-600'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" />
                  Admin Dashboard
                </Link>
              )}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
