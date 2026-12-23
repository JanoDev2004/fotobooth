import React, { useState, useRef, useEffect, useMemo } from 'react';
import { flushSync } from 'react-dom';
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
  X,
  Star,
  CheckCheck,
  Loader2,
  Trash2,
  MailOpen,
  Mail,
  Images,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useFeedbackStore } from '../../stores/useFeedbackStore';
import { useHeroSlideStore } from '../../stores/useHeroSlideStore';
import { formatDate } from '../../utils/dateFormat';
import { connectSocket } from '../../lib/socket';

export default function AdminHeader({
  activeNav = 'overview',
  searchQuery = '',
  onSearchChange,
  onCreateNew,
  onNavigateTab,
  darkMode,
  toggleDarkMode,
  user,
  onLogout,
  onOpenMobileSidebar,
}) {
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const profileRef = useRef(null);
  const notifRef = useRef(null);
  const mobileSearchRef = useRef(null);
  const mobileInputRef = useRef(null);
  const themeBtnRef = useRef(null);

  const {
    notifications: feedbackNotifications,
    unreadNotificationCount: unreadFeedbackCount,
    notificationsLoading: feedbackNotifsLoading,
    fetchFeedbackNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    updateFeedbackStatus,
    dismissNotification,
    receiveRealtimeNotification,
  } = useFeedbackStore();

  const {
    notifications: slideNotifications,
    unreadNotificationCount: unreadSlideCount,
    notificationsLoading: slideNotifsLoading,
    fetchHeroSlideNotifications,
    markHeroSlideNotificationAsRead,
    markAllHeroSlideNotificationsAsRead,
    updateHeroSlideNotificationStatus,
    dismissHeroSlideNotification,
    receiveRealtimeHeroSlideNotification,
  } = useHeroSlideStore();

  const totalUnreadCount = unreadFeedbackCount + unreadSlideCount;
  const notificationsLoading = feedbackNotifsLoading || slideNotifsLoading;

  const combinedNotifications = useMemo(() => {
    const fb = (feedbackNotifications || []).map((item) => ({
      ...item,
      _notifType: 'feedback',
    }));
    const slides = (slideNotifications || []).map((item) => ({
      ...item,
      _notifType: 'hero-slide',
    }));
    return [...fb, ...slides].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [feedbackNotifications, slideNotifications]);

  useEffect(() => {
    fetchFeedbackNotifications();
    fetchHeroSlideNotifications();

    const socket = connectSocket();
    const joinRoom = () => socket.emit('join_admin_notifications');
    if (socket.connected) joinRoom();
    socket.on('connect', joinRoom);

    const handleRealtimeFeedback = (payload) => {
      receiveRealtimeNotification(payload);
    };
    const handleFeedbackSync = () => {
      fetchFeedbackNotifications();
    };

    const handleRealtimeSlide = (payload) => {
      receiveRealtimeHeroSlideNotification(payload);
    };
    const handleSlideSync = () => {
      fetchHeroSlideNotifications();
    };

    socket.on('feedback_notification', handleRealtimeFeedback);
    socket.on('feedback_notification_sync', handleFeedbackSync);
    socket.on('hero_slide_notification', handleRealtimeSlide);
    socket.on('hero_slide_notification_sync', handleSlideSync);

    return () => {
      socket.off('connect', joinRoom);
      socket.off('feedback_notification', handleRealtimeFeedback);
      socket.off('feedback_notification_sync', handleFeedbackSync);
      socket.off('hero_slide_notification', handleRealtimeSlide);
      socket.off('hero_slide_notification_sync', handleSlideSync);
      if (socket.connected) {
        socket.emit('leave_admin_notifications');
      }
    };
  }, [
    fetchFeedbackNotifications,
    fetchHeroSlideNotifications,
    receiveRealtimeNotification,
    receiveRealtimeHeroSlideNotification,
  ]);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifDropdownOpen(false);
      }
      if (mobileSearchRef.current && !mobileSearchRef.current.contains(e.target)) {
        setMobileSearchOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (mobileSearchOpen) {
      setTimeout(() => mobileInputRef.current?.focus(), 60);
    }
  }, [mobileSearchOpen]);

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

  const navLabels = {
    overview: 'Overview',
    analytics: 'Users Analytics',
    announcements: 'Announcements',
    feedback: 'Feedback',
  };

  return (
    <div ref={mobileSearchRef} className="relative w-full">
      <header
        className={`w-full h-15 shrink-0 rounded-2xl px-4 sm:px-5 lg:px-6 flex items-center justify-between gap-3 sm:gap-4 border transition-all select-none shadow-xs ${darkMode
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
            className={`md:hidden w-9 h-9 rounded-full flex items-center justify-center border transition-colors cursor-pointer ${darkMode
                ? 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-800'
                : 'bg-stone-50 border-stone-200 text-zinc-700 hover:bg-stone-100'
              }`}
          >
            <Menu className="w-4 h-4" />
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
          {/* Mobile Search Icon Button */}
          <button
            type="button"
            onClick={() => setMobileSearchOpen((prev) => !prev)}
            aria-label="Search"
            aria-expanded={mobileSearchOpen}
            className={`sm:hidden w-9 h-9 rounded-full flex items-center justify-center border transition-all cursor-pointer ${mobileSearchOpen
                ? 'bg-blue-500 border-blue-500 text-white'
                : darkMode
                  ? 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-800'
                  : 'bg-stone-50 border-stone-200 text-zinc-700 hover:bg-stone-100'
              }`}
          >
            {mobileSearchOpen ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
          </button>

          {/* Desktop Search Input */}
          <div className="relative hidden sm:block">
            <Search
              className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${darkMode ? 'text-zinc-500' : 'text-zinc-400'
                }`}
            />
            <input
              type="text"
              placeholder="Search designs & layouts..."
              value={searchQuery}
              onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
              className={`w-64 pl-10 pr-4 py-2 rounded-full text-xs font-medium border-0 outline-none transition-all focus:outline-none focus:ring-0 ${darkMode
                  ? 'bg-zinc-900 text-zinc-200 placeholder-zinc-500'
                  : 'bg-stone-100/80 text-zinc-900 placeholder-zinc-400 focus:bg-stone-100'
                }`}
            />
          </div>

          {/* Top-Right "+ Create" Pill/Circle Button */}
          <button
            onClick={onCreateNew}
            aria-label="Create new announcement"
            className="w-9 h-9 sm:w-auto sm:h-9 sm:px-4 rounded-full flex items-center justify-center gap-1.5 text-xs font-bold tracking-wide transition-all shadow-xs cursor-pointer bg-blue-500 hover:bg-blue-600 text-white active:scale-95"
          >
            <Plus className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
            <span className="hidden sm:inline">Create</span>
          </button>

          {/* Notifications Popover */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => {
                const nextOpen = !notifDropdownOpen;
                setNotifDropdownOpen(nextOpen);
                if (nextOpen) {
                  fetchFeedbackNotifications();
                  fetchHeroSlideNotifications();
                }
              }}
              aria-label="Notifications"
              className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all cursor-pointer relative ${darkMode
                  ? 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-800'
                  : 'bg-stone-50 border-stone-200 text-zinc-700 hover:bg-stone-100'
                }`}
            >
              <Bell className="w-4 h-4" />
              {totalUnreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-blue-500 text-white text-[10px] font-bold flex items-center justify-center shadow-xs">
                  {totalUnreadCount > 9 ? '9+' : totalUnreadCount}
                </span>
              )}
            </button>

            <AnimatePresence>
              {notifDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -6 }}
                  className={`fixed inset-x-3 top-20 z-50 sm:inset-x-auto sm:absolute sm:right-0 sm:top-12 sm:z-30 sm:w-96 rounded-2xl p-3.5 shadow-xl border ${darkMode
                      ? 'bg-[#181920] border-zinc-800 text-zinc-200'
                      : 'bg-white border-stone-200 text-zinc-800'
                    }`}
                >
                  <div
                    className={`flex items-center justify-between pb-2.5 mb-2.5 border-b ${
                      darkMode ? 'border-zinc-800' : 'border-stone-100'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider">
                        Notifications
                      </span>
                      {totalUnreadCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/15 text-blue-500">
                          {totalUnreadCount} unread
                        </span>
                      )}
                    </div>

                    {totalUnreadCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          markAllNotificationsAsRead();
                          markAllHeroSlideNotificationsAsRead();
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-500 hover:text-blue-400 cursor-pointer"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        <span>Mark all read</span>
                      </button>
                    )}
                  </div>

                  <div className="max-h-[60vh] sm:max-h-72 overflow-y-auto space-y-2 pr-0.5">
                    {notificationsLoading && combinedNotifications.length === 0 ? (
                      <div className="py-8 flex items-center justify-center gap-2 text-xs text-zinc-400">
                        <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                        <span>Loading notifications...</span>
                      </div>
                    ) : combinedNotifications.length === 0 ? (
                      <p className={`py-8 text-center text-xs ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
                        No notifications yet.
                      </p>
                    ) : (
                      combinedNotifications.map((item) => {
                        const isUnread = item.status === 'unread';
                        const isSlide = item._notifType === 'hero-slide';

                        const handleItemClick = async () => {
                          if (isSlide) {
                            if (isUnread) await markHeroSlideNotificationAsRead(item._id);
                            setNotifDropdownOpen(false);
                            if (onNavigateTab) onNavigateTab('hero-slides');
                          } else {
                            if (isUnread) await markNotificationAsRead(item._id);
                            setNotifDropdownOpen(false);
                            if (onNavigateTab) onNavigateTab('feedback');
                          }
                        };

                        return (
                          <div
                            key={`${item._notifType}-${item._id}`}
                            onClick={handleItemClick}
                            role="button"
                            tabIndex={0}
                            onKeyDown={async (e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                await handleItemClick();
                              }
                            }}
                            className={`w-full text-left p-2.5 rounded-xl text-xs border transition-colors cursor-pointer ${
                              isUnread
                                ? darkMode
                                  ? 'bg-blue-500/10 border-blue-500/30 hover:bg-blue-500/15'
                                  : 'bg-blue-50/80 border-blue-200/80 hover:bg-blue-50'
                                : darkMode
                                  ? 'bg-zinc-900 border-zinc-800 hover:bg-zinc-800/80'
                                  : 'bg-stone-50 border-stone-200/60 hover:bg-stone-100/80'
                            }`}
                          >
                            <div className="flex items-start gap-2.5">
                              {isSlide && item.imageUrl && (
                                <img
                                  src={item.imageUrl}
                                  alt=""
                                  className="w-9 h-12 rounded-lg object-cover shrink-0 border border-black/10"
                                />
                              )}

                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2 mb-1">
                                  <div className="flex items-center gap-1.5 min-w-0">
                                    {isUnread && (
                                      <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
                                    )}
                                    <span className="font-bold truncate">
                                      {isSlide
                                        ? item.authorName || 'Anonymous'
                                        : item.fullName?.trim() || item.anonymousUserId || 'User-ANON'}
                                    </span>
                                  </div>

                                  {isSlide ? (
                                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-sky-500/15 text-sky-500 shrink-0">
                                      <Images className="w-3 h-3" />
                                      Cloud Strip
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-amber-400 shrink-0">
                                      <Star className="w-3 h-3 fill-amber-400" />
                                      {item.rating || 5}
                                    </span>
                                  )}
                                </div>

                                <p
                                  className={`text-[11px] line-clamp-2 ${
                                    darkMode ? 'text-zinc-300' : 'text-zinc-600'
                                  }`}
                                >
                                  {isSlide
                                    ? `Saved "${item.title || 'Community Shot'}" to cloud gallery`
                                    : item.message || 'Rated their photobooth experience.'}
                                </p>

                                <div className="flex items-center justify-between gap-2 mt-1.5">
                                  <span className="text-[10px] text-zinc-400">
                                    {formatDate(item.createdAt)}
                                  </span>
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      title={isUnread ? 'Mark as read' : 'Mark as unread'}
                                      aria-label={isUnread ? 'Mark as read' : 'Mark as unread'}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        if (isSlide) {
                                          updateHeroSlideNotificationStatus(item._id, {
                                            status: isUnread ? 'read' : 'unread',
                                          });
                                        } else {
                                          updateFeedbackStatus(item._id, {
                                            status: isUnread ? 'read' : 'unread',
                                          });
                                        }
                                      }}
                                      className={`p-1 rounded-lg transition-colors cursor-pointer ${
                                        darkMode
                                          ? 'text-zinc-400 hover:text-sky-400 hover:bg-zinc-800'
                                          : 'text-zinc-500 hover:text-blue-600 hover:bg-stone-200/70'
                                      }`}
                                    >
                                      {isUnread ? (
                                        <MailOpen className="w-3.5 h-3.5" />
                                      ) : (
                                        <Mail className="w-3.5 h-3.5" />
                                      )}
                                    </button>
                                    <button
                                      type="button"
                                      title="Remove notification"
                                      aria-label="Remove notification"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        if (isSlide) {
                                          dismissHeroSlideNotification(item._id);
                                        } else {
                                          dismissNotification(item._id);
                                        }
                                      }}
                                      className={`p-1 rounded-lg transition-colors cursor-pointer ${
                                        darkMode
                                          ? 'text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10'
                                          : 'text-zinc-500 hover:text-rose-600 hover:bg-rose-50'
                                      }`}
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setNotifDropdownOpen(false);
                        if (onNavigateTab) onNavigateTab('hero-slides');
                      }}
                      className={`py-2 rounded-xl text-xs font-bold text-center transition-colors cursor-pointer ${
                        darkMode
                          ? 'bg-zinc-900 hover:bg-zinc-800 text-sky-400'
                          : 'bg-stone-100 hover:bg-stone-200/80 text-blue-600'
                      }`}
                    >
                      Hero Gallery
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setNotifDropdownOpen(false);
                        if (onNavigateTab) onNavigateTab('feedback');
                      }}
                      className={`py-2 rounded-xl text-xs font-bold text-center transition-colors cursor-pointer ${
                        darkMode
                          ? 'bg-zinc-900 hover:bg-zinc-800 text-sky-400'
                          : 'bg-stone-100 hover:bg-stone-200/80 text-blue-600'
                      }`}
                    >
                      All Feedback
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Theme Toggle (Dark / Light) */}
          <button
            ref={themeBtnRef}
            onClick={handleThemeToggle}
            aria-label="Toggle color mode"
            className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all cursor-pointer ${darkMode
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
              className="w-9 h-9 rounded-full overflow-hidden cursor-pointer hover:scale-105 transition-transform"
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
                  className={`absolute right-0 top-12 z-30 w-56 rounded-2xl p-2 shadow-lg border ${darkMode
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
                    className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${darkMode ? 'hover:bg-zinc-800 text-zinc-300' : 'hover:bg-stone-100 text-zinc-700'
                      }`}
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-blue-500" />
                    <span>Launch Public Booth</span>
                  </Link>

                  <button
                    onClick={onLogout}
                    className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer text-left ${darkMode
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

      {/* Mobile Search Modal Dropdown below header */}
      <AnimatePresence>
        {mobileSearchOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className={`sm:hidden absolute left-0 right-0 top-full mt-2 z-40 rounded-2xl p-3 border shadow-xl ${darkMode
                ? 'bg-[#16171d] border-zinc-800 text-zinc-100 shadow-black/50'
                : 'bg-white border-stone-200 text-zinc-900 shadow-slate-900/10'
              }`}
          >
            <div className="relative flex items-center">
              <Search
                className={`w-4 h-4 absolute left-3.5 pointer-events-none ${darkMode ? 'text-zinc-500' : 'text-zinc-400'
                  }`}
              />
              <input
                ref={mobileInputRef}
                type="text"
                placeholder="Search designs & layouts..."
                value={searchQuery}
                onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
                aria-label="Search designs and layouts"
                className={`w-full pl-10 pr-9 py-2.5 rounded-full text-xs font-medium border-0 outline-none transition-all focus:outline-none focus:ring-0 ${darkMode
                    ? 'bg-zinc-900 text-zinc-100 placeholder-zinc-500'
                    : 'bg-stone-100/80 text-zinc-900 placeholder-zinc-400 focus:bg-stone-100'
                  }`}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange && onSearchChange('')}
                  aria-label="Clear search"
                  className={`absolute right-3 p-1 rounded-full cursor-pointer ${darkMode ? 'text-zinc-400 hover:text-white' : 'text-zinc-400 hover:text-zinc-700'
                    }`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
