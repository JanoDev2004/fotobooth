import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { usePhotoboothStore } from '../../stores/usePhotoboothStore';
import { useAnnouncementsStore } from '../../stores/useAnnouncementsStore';
import { formatDate } from '../../utils/dateFormat';

/**
 * Open editorial "Latest drops & announcements" section powered by published admin announcements.
 */
export default function LatestDropsSection() {
  const { darkMode } = usePhotoboothStore();
  const { announcements, fetchAnnouncements } = useAnnouncementsStore();

  useEffect(() => {
    fetchAnnouncements();
  }, [fetchAnnouncements]);

  const latestAnnouncements = announcements.filter((a) => a.isPublished).slice(0, 3);

  return (
    <section id="latest-drops" className="w-full max-w-6xl mx-auto px-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
        <div>
          <span
            className={`text-[11px] font-black uppercase tracking-[0.28em] ${
              darkMode ? 'text-zinc-400' : 'text-zinc-500'
            }`}
          >
            STUDIO UPDATES
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black mt-2 tracking-tight">
            Latest drops & announcements
          </h2>
          <p
            className={`text-xs sm:text-sm mt-2 max-w-lg leading-relaxed ${
              darkMode ? 'text-zinc-400' : 'text-zinc-600'
            }`}
          >
            Every update, layout drop, and upcoming announcement from our studio.
          </p>
        </div>

        <Link
          to="/announcements"
          className="self-start md:self-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold bg-gradient-to-r from-sky-400 to-blue-600 hover:from-sky-500 hover:to-blue-700 text-white shadow-md shadow-blue-500/25 transition-all"
        >
          <span>View all announcements</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {latestAnnouncements.length === 0 ? (
        <div
          className={`py-12 border-y text-center text-sm ${
            darkMode ? 'border-zinc-800 text-zinc-400' : 'border-zinc-200 text-zinc-500'
          }`}
        >
          No announcements posted yet. Check back soon!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {latestAnnouncements.map((post) => {
            const formattedDate = formatDate(post.createdAt);

            return (
              <Link
                key={post._id}
                to="/announcements"
                className="flex flex-col group"
              >
                {post.imageUrl ? (
                  <div className="relative aspect-[4/5] rounded-3xl bg-zinc-950 overflow-hidden shadow-lg">
                    <img
                      src={post.imageUrl}
                      alt={post.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-black/75 text-white backdrop-blur-md">
                      {post.tag || 'Update'}
                    </span>
                  </div>
                ) : (
                  <div className="relative aspect-[4/5] rounded-3xl bg-gradient-to-b from-zinc-950 via-zinc-900 to-zinc-950 p-6 flex flex-col items-center justify-between overflow-hidden shadow-lg border border-zinc-800/80">
                    <div className="w-full flex items-center justify-between text-[9px] font-bold text-zinc-300 uppercase tracking-wider">
                      <span>★ {post.tag || 'Update'}</span>
                      <span>STUDIO DROP</span>
                    </div>

                    <div className="my-auto text-center px-3">
                      <span className="inline-block bg-zinc-100 text-zinc-950 px-3.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shadow-lg mb-4">
                        {post.tag || 'Update'}
                      </span>
                      <h4 className="text-lg font-black text-white leading-snug line-clamp-3">
                        {post.title}
                      </h4>
                    </div>

                    <span className="text-[9px] font-mono text-zinc-500 tracking-widest">
                      ★ FOTOBOOTH.STUDIO ★
                    </span>
                  </div>
                )}

                <div className="pt-4 px-1 flex flex-col">
                  <span
                    className={`text-[11px] font-black uppercase tracking-wider ${
                      darkMode ? 'text-zinc-400' : 'text-zinc-500'
                    }`}
                  >
                    {formattedDate}
                  </span>
                  <h3 className="text-base md:text-lg font-extrabold mt-1 line-clamp-2 transition-colors">
                    {post.title}
                  </h3>
                  <p className={`text-xs sm:text-sm mt-1.5 leading-relaxed line-clamp-2 ${darkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
                    {post.content}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
