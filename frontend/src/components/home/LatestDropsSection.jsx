import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { usePhotoboothStore } from '../../stores/usePhotoboothStore';
import { useAnnouncementsStore } from '../../stores/useAnnouncementsStore';
import { formatDate } from '../../utils/dateFormat';

/**
 * 3-card showcase layout for Latest Drops & Announcements with curved callout annotations.
 */
export default function LatestDropsSection() {
  const { darkMode } = usePhotoboothStore();
  const { announcements, fetchAnnouncements } = useAnnouncementsStore();

  useEffect(() => {
    fetchAnnouncements();
  }, [fetchAnnouncements]);

  const latestAnnouncements = announcements
    .filter((a) => a.isPublished && a.featured)
    .slice(0, 3);

  return (
    <section id="latest-drops" className="w-full max-w-6xl mx-auto px-6">
      {/* Centered Editorial Header */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="text-center max-w-2xl mx-auto mb-12 md:mb-16"
      >
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight leading-[1.15]">
          Latest Drops &amp;{' '}
          <span className="bg-gradient-to-r from-sky-400 to-blue-600 bg-clip-text text-transparent">
            Announcements
          </span>
        </h2>
        <p
          className={`text-xs sm:text-sm mt-3 max-w-md mx-auto leading-relaxed ${
            darkMode ? 'text-zinc-400' : 'text-zinc-600'
          }`}
        >
          Every update, layout drop, and upcoming studio feature — all in one place.
        </p>
      </motion.div>

      {latestAnnouncements.length === 0 ? (
        <div
          className={`py-12 border-y text-center text-sm ${
            darkMode ? 'border-zinc-800 text-zinc-400' : 'border-zinc-200 text-zinc-500'
          }`}
        >
          No announcements posted yet. Check back soon!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch">
          {latestAnnouncements.map((post, idx) => {
            const formattedDate = formatDate(post.createdAt);

            return (
              <motion.div
                key={post._id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.45,
                  delay: idx * 0.08,
                  ease: [0.22, 1, 0.36, 1]
                }}
                className="relative flex flex-col"
              >
                {/* Main Card */}
                <Link
                  to="/announcements"
                  className={`group flex-1 flex flex-col rounded-3xl p-4 sm:p-5 border transition-all duration-300 hover:-translate-y-1 ${
                    darkMode
                      ? 'bg-[#121318] border-zinc-800/90 hover:border-zinc-700 shadow-[0_12px_36px_rgba(0,0,0,0.45)]'
                      : 'bg-white border-zinc-200/90 hover:border-zinc-300 shadow-[0_12px_36px_rgba(15,23,42,0.06)] hover:shadow-[0_18px_42px_rgba(15,23,42,0.1)]'
                  }`}
                >
                  {/* Inner Preview Container */}
                  <div
                    className={`relative w-full aspect-[4/3] rounded-2xl overflow-hidden ${
                      darkMode ? 'bg-zinc-900' : 'bg-zinc-100'
                    }`}
                  >
                    {post.imageUrl ? (
                      <>
                        <img
                          src={post.imageUrl}
                          alt={post.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-black/70 text-white backdrop-blur-md">
                          {post.tag || 'Update'}
                        </span>
                      </>
                    ) : (
                      <div className="w-full h-full p-4 flex flex-col items-center justify-center">
                        <div
                          className={`w-full rounded-xl p-4 border shadow-sm transition-transform duration-300 group-hover:scale-[1.02] ${
                            darkMode
                              ? 'bg-[#181920] border-zinc-800'
                              : 'bg-white border-zinc-200/80'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-2.5">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-500/15 text-blue-500">
                              <Sparkles className="w-3 h-3" />
                              {post.tag || 'Update'}
                            </span>
                            <span
                              className={`text-[10px] font-medium ${
                                darkMode ? 'text-zinc-500' : 'text-zinc-400'
                              }`}
                            >
                              {formattedDate}
                            </span>
                          </div>
                          <p
                            className={`text-sm font-bold line-clamp-2 leading-snug ${
                              darkMode ? 'text-zinc-100' : 'text-zinc-900'
                            }`}
                          >
                            {post.title}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Card Footer Copy */}
                  <div className="pt-4 px-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[11px] font-bold uppercase tracking-wider ${
                          darkMode ? 'text-zinc-500' : 'text-zinc-400'
                        }`}
                      >
                        {formattedDate}
                      </span>
                    </div>
                    <h3
                      className={`text-base sm:text-lg font-extrabold mt-1 line-clamp-1 tracking-tight transition-colors ${
                        darkMode
                          ? 'text-zinc-100 group-hover:text-sky-400'
                          : 'text-zinc-950 group-hover:text-blue-600'
                      }`}
                    >
                      {post.title}
                    </h3>
                    <p
                      className={`text-xs sm:text-sm mt-1.5 leading-relaxed line-clamp-2 ${
                        darkMode ? 'text-zinc-400' : 'text-zinc-600'
                      }`}
                    >
                      {post.content}
                    </p>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Centered View All Updates Link */}
      <div className="mt-10 flex justify-center">
        <Link
          to="/announcements"
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs sm:text-sm font-bold bg-gradient-to-r from-sky-400 to-blue-600 hover:from-sky-500 hover:to-blue-700 text-white shadow-md shadow-blue-500/25 transition-all hover:-translate-y-0.5"
        >
          <span>View all updates</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </section>
  );
}
