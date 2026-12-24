import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, Megaphone, X } from 'lucide-react';
import { usePhotoboothStore } from '../../stores/usePhotoboothStore';
import { useAnnouncementsStore } from '../../stores/useAnnouncementsStore';
import { formatDate } from '../../utils/dateFormat';

const READ_STORAGE_KEY = 'fotobooth_read_announcements_v1';

function loadReadIds() {
  try {
    const raw = localStorage.getItem(READ_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveReadIds(ids) {
  try {
    localStorage.setItem(READ_STORAGE_KEY, JSON.stringify(ids));
  } catch {}
}

/**
 * Displays a modal on the Home page whenever there is a published announcement
 * the user has not yet marked as read in localStorage.
 */
export default function NewAnnouncementModal() {
  const { darkMode } = usePhotoboothStore();
  const { announcements, fetchAnnouncements } = useAnnouncementsStore();
  const [readIds, setReadIds] = useState(() => loadReadIds());
  const [dismissedForSession, setDismissedForSession] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    fetchAnnouncements().finally(() => {
      if (active) setReady(true);
    });
    return () => {
      active = false;
    };
  }, [fetchAnnouncements]);

  const unreadAnnouncements = useMemo(() => {
    const published = announcements.filter((a) => a.isPublished);
    const readSet = new Set(readIds);
    return published
      .filter((a) => !readSet.has(a._id))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [announcements, readIds]);

  const currentAnnouncement = ready && !dismissedForSession ? unreadAnnouncements[0] || null : null;

  const handleMarkAsRead = (id) => {
    if (!id) return;
    setReadIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      saveReadIds(next);
      return next;
    });
  };

  return (
    <AnimatePresence>
      {currentAnnouncement && (
        <motion.div
          key="new-announcement-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={() => setDismissedForSession(true)}
          className="fixed inset-0 z-[90] bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <motion.div
            key={currentAnnouncement._id}
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-announcement-title"
            className={`relative w-full max-w-sm max-h-[82vh] flex flex-col rounded-3xl border overflow-hidden shadow-2xl ${
              darkMode
                ? 'bg-[#121318] border-zinc-800 text-zinc-100'
                : 'bg-white border-zinc-200 text-zinc-900'
            }`}
          >
            {/* Top Close Button (dismisses for this visit without marking read) */}
            <button
              type="button"
              onClick={() => setDismissedForSession(true)}
              aria-label="Close for now"
              className={`absolute top-3 right-3 z-20 p-1.5 rounded-full backdrop-blur-md transition-colors cursor-pointer ${
                currentAnnouncement.imageUrl
                  ? 'bg-black/50 hover:bg-black/70 text-white'
                  : darkMode
                  ? 'bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300'
                  : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'
              }`}
            >
              <X className="w-4 h-4" />
            </button>

            {/* Optional Banner Image */}
            {currentAnnouncement.imageUrl && (
              <div className="relative w-full h-36 sm:h-44 shrink-0 bg-zinc-900 overflow-hidden">
                <img
                  src={currentAnnouncement.imageUrl}
                  alt={currentAnnouncement.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <span className="absolute bottom-2.5 left-3.5 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-sky-400 to-blue-600 text-white shadow">
                  <Megaphone className="w-3 h-3" />
                  <span>{currentAnnouncement.tag || 'New Drop'}</span>
                </span>
              </div>
            )}

            {/* Body */}
            <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar p-4 sm:p-5 space-y-2.5">
              {!currentAnnouncement.imageUrl && (
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-sky-400 to-blue-600 text-white">
                    <Megaphone className="w-3 h-3" />
                    <span>{currentAnnouncement.tag || 'New Drop'}</span>
                  </span>
                </div>
              )}

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                  <span className={darkMode ? 'text-zinc-400' : 'text-zinc-500'}>
                    {formatDate(currentAnnouncement.createdAt)}
                  </span>
                  {unreadAnnouncements.length > 1 && (
                    <span className="text-blue-500 font-bold">
                      {unreadAnnouncements.length} unread updates
                    </span>
                  )}
                </div>
                <h2
                  id="new-announcement-title"
                  className="text-base sm:text-lg font-black tracking-tight leading-snug"
                >
                  {currentAnnouncement.title}
                </h2>
                <p
                  className={`text-xs leading-relaxed line-clamp-3 ${
                    darkMode ? 'text-zinc-300' : 'text-zinc-600'
                  }`}
                >
                  {currentAnnouncement.content}
                </p>
              </div>
            </div>

            {/* Pinned Footer Actions */}
            <div
              className={`px-4 sm:px-5 py-3 border-t flex items-center justify-between gap-3 shrink-0 ${
                darkMode ? 'border-zinc-800/80' : 'border-zinc-200/80'
              }`}
            >
              <Link
                to="/announcements"
                onClick={() => handleMarkAsRead(currentAnnouncement._id)}
                className={`inline-flex items-center gap-1.5 text-xs font-bold transition-colors ${
                  darkMode
                    ? 'text-zinc-400 hover:text-white'
                    : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                <span>View all updates</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>

              <button
                type="button"
                onClick={() => handleMarkAsRead(currentAnnouncement._id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-black bg-gradient-to-r from-sky-400 to-blue-600 hover:from-sky-500 hover:to-blue-700 text-white shadow-md shadow-blue-500/25 cursor-pointer transition-all active:scale-95"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Mark as Read</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
