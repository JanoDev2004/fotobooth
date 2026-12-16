import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Star, MessageSquareHeart } from 'lucide-react';
import { useFeedbackStore } from '../stores/useFeedbackStore';
import { usePhotoboothStore } from '../stores/usePhotoboothStore';
import { formatDate } from '../utils/dateFormat';

/**
 * Landing-page section displaying admin-selected featured anonymous user feedback.
 * Renders nothing if no feedback items are currently featured.
 */
export default function FeaturedFeedbackSection() {
  const { darkMode } = usePhotoboothStore();
  const { featuredItems, fetchFeaturedFeedback } = useFeedbackStore();

  useEffect(() => {
    fetchFeaturedFeedback();
  }, [fetchFeaturedFeedback]);

  if (!featuredItems || featuredItems.length === 0) {
    return null;
  }

  return (
    <section id="featured-feedback" className="w-full max-w-5xl mx-auto px-4">
      <div className="text-center mb-8">
        <span className="text-[11px] font-black uppercase tracking-[0.25em] text-blue-500 inline-flex items-center gap-1.5">
          <MessageSquareHeart className="w-3.5 h-3.5" />
          <span>COMMUNITY LOVE</span>
        </span>
        <h2 className="text-3xl md:text-4xl font-extrabold mt-2 tracking-tight">
          What users are saying
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {featuredItems.slice(0, 6).map((item, idx) => (
          <motion.div
            key={item._id}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: idx * 0.05 }}
            className={`rounded-3xl border p-5 flex flex-col justify-between gap-3 transition-all ${
              darkMode
                ? 'bg-[#121318]/95 border-zinc-800 shadow-lg'
                : 'bg-white border-zinc-200 shadow-md'
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-lg font-mono text-[11px] font-bold bg-blue-500/12 text-blue-500">
                  {item.anonymousUserId || 'User-ANON'}
                </span>
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: item.rating || 5 }).map((_, starIdx) => (
                    <Star key={starIdx} className="w-3.5 h-3.5 fill-sky-400 text-blue-500" />
                  ))}
                </div>
              </div>

              <p
                className={`text-xs sm:text-sm leading-relaxed ${
                  darkMode ? 'text-zinc-300' : 'text-zinc-700'
                }`}
              >
                {item.message ? `"${item.message}"` : 'Rated 5 stars after downloading!'}
              </p>
            </div>

            <span className={`text-[10px] ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
              {formatDate(item.createdAt)}
            </span>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
