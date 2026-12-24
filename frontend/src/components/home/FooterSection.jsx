import React from 'react';
import { Link } from 'react-router-dom';
import { usePhotoboothStore } from '../../stores/usePhotoboothStore';

/**
 * Flush-bottom landing page footer with public page links and copyright.
 */
export default function FooterSection() {
  const { darkMode } = usePhotoboothStore();

  return (
    <footer
      id="contacts"
      className={`w-full border-t py-8 px-6 mt-auto mb-0 transition-colors duration-300 ${
        darkMode
          ? 'border-zinc-800/80 bg-[#090a0f] text-zinc-400'
          : 'border-zinc-200/80 bg-[#f4f5f7] text-zinc-600'
      }`}
    >
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-5 md:gap-4 text-xs">
        <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-2.5 gap-y-1.5 text-center md:text-left">
          <Link to="/" className="flex items-center gap-2 group">
            <img
              src="/logos/logo-icon.png"
              alt=""
              aria-hidden="true"
              className={`h-8 w-auto object-contain transition-transform duration-300 group-hover:scale-105 ${
                darkMode ? 'invert' : ''
              }`}
            />
            <span
              className={`flex flex-col items-start leading-none ${
                darkMode ? 'text-white' : 'text-zinc-950'
              }`}
            >
              <span
                className="text-[16px] font-extrabold tracking-[0.04em] uppercase leading-[0.95]"
                style={{ fontFamily: "'Playfair Display', Georgia, 'Times New Roman', serif" }}
              >
                FOTO
              </span>
              <span className="text-[8px] font-light tracking-[0.42em] uppercase opacity-80 mt-0.5 pl-[1px]">
                BOOTH
              </span>
            </span>
          </Link>
          <span className="hidden sm:inline text-zinc-500">•</span>
          <span className="w-full sm:w-auto text-[11px] sm:text-xs">capture the moment, cherish the magic</span>
        </div>

        <div className="flex flex-col md:flex-row items-center gap-3 md:gap-4 text-[11px]">
          <div className="flex items-center gap-x-4 gap-y-2 flex-wrap justify-center">
            <Link to="/announcements" className="hover:text-blue-500 font-semibold transition-colors">
              Announcements
            </Link>
            <Link to="/recommendations" className="hover:text-blue-500 font-semibold transition-colors">
              Feedback
            </Link>
            <Link to="/contact" className="hover:text-blue-500 font-semibold transition-colors">
              Contact
            </Link>
            <Link to="/privacy" className="hover:text-blue-500 font-semibold transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-blue-500 font-semibold transition-colors">
              Terms of Use
            </Link>
          </div>
          <span className="text-zinc-500 text-center">© 2026 foto booth. All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
}
