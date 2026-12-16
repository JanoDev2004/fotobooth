import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Bell,
  Plus,
  Sun,
  Moon,
  Menu,
  ChevronRight,
  LogOut,
  ExternalLink,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminHeader({
  activeNav = 'overview',
  searchQuery = '',
  onSearchChange,
  onCreateNew,
  darkMode,
  toggleDarkMode,
  user,
  onLogout,
  onOpenMobileSidebar,
}) {
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const profileRef = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const navLabels = {
    overview: 'Overview',
    analytics: 'Users Analytics',
    announcements: 'Announcements',
    feedback: 'Feedback',
  };

  const notifications = [
    { id: 1, title: 'New Layout Loaded', desc: '4-shot vertical strip template is active', time: '10m ago' },
    { id: 2, title: 'Redis Rate Limiter', desc: 'Upstash session security verified', time: '1h ago' },
  ];

  return (
    <header
      className={`w-full h-15 shrink-0 rounded-2xl px-5 lg:px-6 flex items-center justify-between gap-4 border transition-all select-none shadow-xs ${
        darkMode
          ? 'bg-[#16171d] border-zinc-800/80 text-zinc-100'
          : 'bg-white border-stone-200/80 text-zinc-900'
      }`}
    >
      {/* Left: Mobile Toggle, Desktop Collapse & Breadcrumb */}
      <div className="flex items-center gap-3">
        {/* Mobile Sidebar Trigger */}
        <button
          onClick={onOpenMobileSidebar}
          aria-label="Open sidebar menu"
          className={`md:hidden p-2 rounded-xl border transition-colors cursor-pointer ${
            darkMode
              ? 'bg-zinc-900 border-zinc-800 text-zinc-300'
              : 'bg-stone-50 border-stone-200 text-zinc-700'
          }`}
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Clean Minimal Breadcrumb */}
        <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-1.5 text-xs font-semibold">
          <span className={darkMode ? 'text-zinc-500' : 'text-zinc-400'}>Studio</span>
          <ChevronRight className={`w-3.5 h-3.5 ${darkMode ? 'text-zinc-700' : 'text-zinc-300'}`} />
          <span className={`font-bold ${darkMode ? 'text-zinc-100' : 'text-zinc-900'}`}>
            {navLabels[activeNav] || 'Overview'}
          </span>
        </nav>
      </div>

      {/* Center/Right Action Bar */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Search Input */}
        <div className="relative">
          <Search
            className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${
              darkMode ? 'text-zinc-500' : 'text-zinc-400'
            }`}
          />
          <input
            type="text"
            placeholder="Search designs & layouts..."
            value={searchQuery}
            onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
            className={`w-40 sm:w-64 pl-10 pr-4 py-2 rounded-xl text-xs font-medium border transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
              darkMode
                ? 'bg-zinc-900 border-zinc-800 text-zinc-200 placeholder-zinc-500 focus:border-zinc-700'
                : 'bg-stone-50 border-stone-200 text-zinc-900 placeholder-zinc-400 focus:bg-white focus:border-blue-500/50'
            }`}
          />
        </div>

        {/* Top-Right "+ Create" Pill Button (Kept Orange) */}
        <button
          onClick={onCreateNew}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold tracking-wide transition-all shadow-xs cursor-pointer bg-blue-500 hover:bg-blue-600 text-white active:scale-95"
        >
          <Plus className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Create</span>
        </button>

        {/* Notifications Popover */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
            aria-label="Notifications"
            className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-all cursor-pointer relative ${
              darkMode
                ? 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-800'
                : 'bg-stone-50 border-stone-200 text-zinc-700 hover:bg-stone-100'
            }`}
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-blue-500" />
          </button>

          <AnimatePresence>
            {notifDropdownOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: -6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -6 }}
                className={`absolute right-0 top-12 z-30 w-72 rounded-2xl p-3.5 shadow-lg border ${
                  darkMode
                    ? 'bg-[#181920] border-zinc-800 text-zinc-200'
                    : 'bg-white border-stone-200 text-zinc-800'
                }`}
              >
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-stone-100 dark:border-zinc-800">
                  <span className="text-xs font-bold uppercase tracking-wider">Studio Alerts</span>
                  <span className="text-[10px] font-semibold text-blue-500">2 new</span>
                </div>
                <div className="space-y-2">
                  {notifications.map((item) => (
                    <div
                      key={item.id}
                      className={`p-2.5 rounded-xl text-xs ${
                        darkMode ? 'bg-zinc-900 border border-zinc-800' : 'bg-stone-50 border border-stone-200/60'
                      }`}
                    >
                      <p className="font-bold text-xs">{item.title}</p>
                      <p className={`text-[11px] ${darkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
                        {item.desc}
                      </p>
                      <span className="text-[9px] text-zinc-400 mt-1 block">{item.time}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Theme Toggle (Dark / Light) */}
        <button
          onClick={toggleDarkMode}
          aria-label="Toggle color mode"
          className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-all cursor-pointer ${
            darkMode
              ? 'bg-zinc-900 border-zinc-800 text-sky-400 hover:bg-zinc-800'
              : 'bg-stone-50 border-stone-200 text-zinc-700 hover:bg-stone-100'
          }`}
        >
          {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Admin Avatar & Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
            aria-label="Admin account menu"
            className="w-9 h-9 rounded-xl overflow-hidden cursor-pointer hover:scale-105 transition-transform"
          >
            <div className="w-full h-full bg-blue-500 text-white font-extrabold text-xs flex items-center justify-center">
              {(user?.fullName || 'A').charAt(0).toUpperCase()}
            </div>
          </button>

          <AnimatePresence>
            {profileDropdownOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: -6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -6 }}
                className={`absolute right-0 top-12 z-30 w-56 rounded-2xl p-2 shadow-lg border ${
                  darkMode
                    ? 'bg-[#181920] border-zinc-800 text-zinc-200'
                    : 'bg-white border-stone-200 text-zinc-800'
                }`}
              >
                <div className="px-3 py-2 border-b border-stone-100 dark:border-stone-200 mb-1">
                  <p className="text-xs font-bold leading-tight truncate">
                    {user?.fullName || 'Administrator'}
                  </p>
                  <p className={`text-[10px] truncate ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                    {user?.email || 'admin@fotobooth.com'}
                  </p>
                </div>

                <Link
                  to="/"
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                    darkMode ? 'hover:bg-zinc-800 text-zinc-300' : 'hover:bg-stone-100 text-zinc-700'
                  }`}
                >
                  <ExternalLink className="w-3.5 h-3.5 text-blue-500" />
                  <span>Launch Public Booth</span>
                </Link>

                <button
                  onClick={onLogout}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer text-left ${
                    darkMode
                      ? 'hover:bg-red-950/30 text-red-400'
                      : 'hover:bg-red-50 text-red-600'
                  }`}
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
