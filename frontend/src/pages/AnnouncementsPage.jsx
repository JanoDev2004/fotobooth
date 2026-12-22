import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Megaphone, Pin, Calendar, X } from 'lucide-react';
import { usePhotoboothStore } from '../stores/usePhotoboothStore';
import { useAnnouncementsStore } from '../stores/useAnnouncementsStore';
import { formatDate } from '../utils/dateFormat';

const TAG_FILTERS = ['All', 'New Drop', 'Update', 'Upcoming', 'Event', 'Maintenance'];

/**
 * Public Announcements page displaying all published announcements with uploaded images.
 */
export default function AnnouncementsPage() {
  const { darkMode } = usePhotoboothStore();
  const { announcements, fetchAnnouncements } = useAnnouncementsStore();

  useEffect(() => {
    fetchAnnouncements();
  }, [fetchAnnouncements]);
  const [selectedTag, setSelectedTag] = useState('All');
  const [activePost, setActivePost] = useState(null);

  const publishedList = useMemo(() => {
    return announcements.filter((a) => {
      if (!a.isPublished) return false;
      if (selectedTag === 'All') return true;
      return a.tag === selectedTag;
    });
  }, [announcements, selectedTag]);

  return (
    <div className="min-h-screen pt-20 pb-16 px-4 relative overflow-x-clip">
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div
          className={`absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[780px] h-[520px] rounded-full blur-[160px] ${
            darkMode ? 'bg-blue-600/20' : 'bg-sky-400/20'
          }`}
        />
      </div>

      <div className="max-w-5xl mx-auto relative z-10 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2.5 mt-8">
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
            Announcements
          </h1>
          <p className={`text-xs sm:text-sm ${darkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
            Stay informed on what just launched and what is coming soon to foto booth.
          </p>
        </div>

        {/* Tag Filter Pills (swipable single row on mobile, centered wrap on desktop) */}
        <div className="w-full overflow-x-auto touch-pan-x overscroll-x-contain no-scrollbar">
          <div className="flex items-center justify-start md:justify-center flex-nowrap md:flex-wrap gap-2 w-max md:w-full mx-auto px-1 pb-1">
            {TAG_FILTERS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(tag)}
                className={`shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer border ${
                  selectedTag === tag
                    ? 'bg-gradient-to-r from-sky-400 to-blue-600 text-white border-blue-500 shadow-sm'
                    : darkMode
                    ? 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                    : 'bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Announcements List */}
        {publishedList.length === 0 ? (
          <div
            className={`rounded-3xl border p-10 text-center text-xs ${
              darkMode ? 'bg-[#121318]/90 border-zinc-800 text-zinc-400' : 'bg-white border-zinc-200 text-zinc-500'
            }`}
          >
            No announcements match this category yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {publishedList.map((post, idx) => (
              <motion.article
                key={post._id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                onClick={() => setActivePost(post)}
                className={`rounded-3xl border overflow-hidden cursor-pointer transition-all hover:-translate-y-1 flex flex-col ${
                  post.pinned ? 'md:col-span-2 md:flex-row' : ''
                } ${
                  darkMode
                    ? 'bg-[#121318]/90 border-zinc-800 hover:border-zinc-700 shadow-lg'
                    : 'bg-white border-zinc-200 hover:border-zinc-300 shadow-md'
                }`}
              >
                {post.imageUrl && (
                  <div
                    className={`relative overflow-hidden bg-zinc-900/20 shrink-0 ${
                      post.pinned ? 'md:w-1/2 h-56 md:h-auto' : 'w-full h-52'
                    }`}
                  >
                    <img
                      src={post.imageUrl}
                      alt={post.title}
                      className="w-full h-full object-cover"
                    />
                    {post.pinned && (
                      <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase bg-gradient-to-r from-sky-400 to-blue-600 text-white shadow">
                        <Pin className="w-3 h-3" />
                        Pinned
                      </span>
                    )}
                  </div>
                )}

                <div className="p-6 flex flex-col justify-between flex-1 gap-3">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="px-2.5 py-0.5 rounded-full font-bold bg-blue-500/12 text-blue-500">
                        {post.tag || 'Update'}
                      </span>
                      <span className={`flex items-center gap-1 ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                        <Calendar className="w-3 h-3" />
                        {formatDate(post.createdAt)}
                      </span>
                    </div>

                    <h2 className="text-lg sm:text-xl font-extrabold tracking-tight leading-snug">
                      {post.title}
                    </h2>

                    <p
                      className={`text-xs sm:text-sm leading-relaxed line-clamp-3 ${
                        darkMode ? 'text-zinc-300' : 'text-zinc-600'
                      }`}
                    >
                      {post.content}
                    </p>
                  </div>

                  <span className="text-xs font-bold text-blue-500">Read full update →</span>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>

      {/* Article Reader Modal */}
      <AnimatePresence>
        {activePost && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setActivePost(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-2xl max-h-[85vh] rounded-3xl border overflow-hidden shadow-2xl flex flex-col ${
                darkMode ? 'bg-[#121318] border-zinc-800 text-zinc-100' : 'bg-white border-zinc-200 text-zinc-900'
              }`}
            >
              {activePost.imageUrl && (
                <div className="w-full h-64 bg-zinc-900 relative shrink-0">
                  <img
                    src={activePost.imageUrl}
                    alt={activePost.title}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setActivePost(null)}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center cursor-pointer hover:bg-black/80"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              <div className="p-6 overflow-y-auto space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-500/12 text-blue-500">
                    {activePost.tag || 'Update'}
                  </span>
                  {!activePost.imageUrl && (
                    <button
                      type="button"
                      onClick={() => setActivePost(null)}
                      className="p-1.5 rounded-full hover:bg-zinc-800/20 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <h2 className="text-xl sm:text-2xl font-black tracking-tight">{activePost.title}</h2>
                <p className={`text-[11px] ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                  Published {formatDate(activePost.createdAt)}
                </p>
                <p className={`text-sm leading-relaxed whitespace-pre-line pt-2 ${darkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>
                  {activePost.content}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
