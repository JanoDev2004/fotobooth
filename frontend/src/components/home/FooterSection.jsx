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
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-2">
          <img
            src="/logos/logo.png"
            alt="foto booth"
            className={`h-6 w-auto object-contain ${darkMode ? 'invert' : ''}`}
          />
          <span className={`font-black text-sm lowercase ${darkMode ? 'text-white' : 'text-zinc-900'}`}>
            foto booth
          </span>
          <span className="text-zinc-500">•</span>
          <span>capture the moment, cherish the magic</span>
        </div>

        <div className="flex items-center gap-4 text-[11px] flex-wrap justify-center">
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
          <span className="text-zinc-500">© 2026 foto booth. All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
}
