import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { usePhotoboothStore } from '../../stores/usePhotoboothStore';
import { useAnnouncementsStore } from '../../stores/useAnnouncementsStore';
import { formatDate } from '../../utils/dateFormat';

/**
 * "Latest drops & announcements" section powered by published admin announcements.
 */
export default function LatestDropsSection() {
  const { darkMode } = usePhotoboothStore();
  const { announcements, fetchAnnouncements } = useAnnouncementsStore();

  useEffect(() => {
    fetchAnnouncements();
  }, [fetchAnnouncements]);

  const latestAnnouncements = announcements.filter((a) => a.isPublished).slice(0, 3);

  return (
    <section id="latest-drops" className="w-full max-w-6xl mx-auto px-4">
      <div className="text-center mb-10">
        <span className="text-[11px] font-black uppercase tracking-[0.25em] text-blue-500">
          STUDIO UPDATES
        </span>
        <h2 className="text-3xl md:text-4xl font-extrabold mt-2 tracking-tight">
          Latest drops & announcements
        </h2>
        <p
          className={`text-xs md:text-sm mt-2 max-w-lg mx-auto leading-relaxed ${
            darkMode ? 'text-zinc-400' : 'text-zinc-600'
          }`}
        >
          Every update, layout drop, and upcoming announcement from our studio. Tap a card to see the full post.
        </p>
      </div>

      {latestAnnouncements.length === 0 ? (
        <div
          className={`rounded-3xl border p-10 text-center text-xs ${
            darkMode ? 'bg-zinc-900 border-zinc-800 text-zinc-400' : 'bg-white border-zinc-200 text-zinc-500'
          }`}
        >
          No announcements posted yet. Check back soon!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {latestAnnouncements.map((post) => {
            const formattedDate = formatDate(post.createdAt);

            return (
              <Link
                key={post._id}
                to="/announcements"
                className={`rounded-3xl overflow-hidden border transition-all flex flex-col hover:-translate-y-1 group ${
                  darkMode
                    ? 'bg-zinc-900 border-zinc-800 shadow-xl hover:border-blue-500/50'
                    : 'bg-white border-zinc-200 shadow-sm hover:shadow-xl hover:border-blue-400'
                }`}
              >
                {post.imageUrl ? (
                  <div className="relative aspect-[4/5] bg-zinc-950 overflow-hidden border-b border-zinc-800/40">
                    <img
                      src={post.imageUrl}
                      alt={post.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider bg-black/70 text-sky-400 backdrop-blur-sm">
                      {post.tag || 'Update'}
                    </span>
                  </div>
                ) : (
                  <div className="relative aspect-[4/5] bg-gradient-to-b from-zinc-950 via-zinc-900 to-zinc-950 p-5 flex flex-col items-center justify-between overflow-hidden border-b border-zinc-800">
                    <div className="w-full flex items-center justify-between text-[8px] font-bold text-sky-400 uppercase">
                      <span>★ {post.tag || 'Update'}</span>
                      <span>STUDIO DROP</span>
                    </div>

                    <div className="my-auto text-center px-3">
                      <span className="inline-block bg-blue-500 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shadow-lg mb-3">
                        {post.tag || 'Update'}
                      </span>
                      <h4 className="text-base font-black text-white leading-snug line-clamp-3">
                        {post.title}
                      </h4>
                    </div>

                    <span className="text-[8px] font-mono text-zinc-500">★ FOTOBOOTH.STUDIO ★</span>
                  </div>
                )}

                <div className="p-5 flex flex-col justify-between flex-1">
                  <div>
                    <span className="text-[10px] font-black text-blue-500 uppercase tracking-wider">
                      {formattedDate}
                    </span>
                    <h3 className="text-sm md:text-base font-bold mt-1 line-clamp-2">
                      {post.title}
                    </h3>
                    <p className={`text-xs mt-1.5 leading-relaxed line-clamp-3 ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                      {post.content}
                    </p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      <div className="text-center mt-8">
        <Link
          to="/announcements"
          className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-bold bg-gradient-to-r from-sky-400 to-blue-600 hover:from-sky-500 hover:to-blue-700 text-white shadow-md shadow-blue-500/25 transition-all"
        >
          View all announcements →
        </Link>
      </div>
    </section>
  );
}
