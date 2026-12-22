import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Star, ArrowLeft, ArrowRight } from 'lucide-react';
import { useFeedbackStore } from '../stores/useFeedbackStore';
import { usePhotoboothStore } from '../stores/usePhotoboothStore';
import { formatDate } from '../utils/dateFormat';

const AVATAR_COLORS = [
  'bg-emerald-600',
  'bg-violet-600',
  'bg-rose-600',
  'bg-amber-600',
  'bg-teal-600',
  'bg-zinc-700',
];

function getAvatarColor(seed = '') {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function GradientStar({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="fb-star-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#2563eb" />
        </linearGradient>
      </defs>
      <polygon
        fill="url(#fb-star-grad)"
        points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"
      />
    </svg>
  );
}

function SpeechBubbleCard({ item, darkMode }) {
  const avatarBg = getAvatarColor(item._id || item.anonymousUserId || 'U');

  return (
    <div className="flex flex-col h-full">
      {/* Speech Bubble */}
      <div
        className={`relative flex-1 rounded-2xl p-6 sm:p-7 border flex flex-col justify-between gap-6 transition-colors ${
          darkMode
            ? 'bg-zinc-900/95 border-zinc-800 text-zinc-100 shadow-lg'
            : 'bg-white border-zinc-200/80 text-zinc-900 shadow-[0_8px_30px_rgba(0,0,0,0.05)]'
        }`}
      >
        <p
          className={`text-sm sm:text-base font-medium leading-relaxed break-words ${
            darkMode ? 'text-zinc-200' : 'text-zinc-700'
          }`}
        >
          {item.message || 'Rated 5 stars after downloading!'}
        </p>

        {/* Stars at bottom-left inside bubble */}
        <div className="flex items-center gap-1">
          {Array.from({ length: item.rating || 5 }).map((_, starIdx) => (
            <GradientStar key={starIdx} className="w-4 h-4" />
          ))}
        </div>

        {/* Speech-bubble bottom-left tail */}
        <div
          className={`absolute -bottom-2 left-6 w-4 h-4 rotate-45 border-r border-b ${
            darkMode
              ? 'bg-zinc-900/95 border-zinc-800'
              : 'bg-white border-zinc-200/80'
          }`}
          aria-hidden="true"
        />
      </div>

      {/* Author row below tail: avatar + Name/User ID + Date */}
      <div className="flex items-center gap-3 mt-5 pl-3">
        <div
          className={`w-10 h-10 rounded-full ${avatarBg} text-white font-semibold text-base flex items-center justify-center shrink-0 shadow-sm select-none`}
          aria-hidden="true"
        >
          {item.fullName?.trim()
            ? item.fullName.trim().charAt(0).toUpperCase()
            : 'U'}
        </div>
        <div className="min-w-0">
          <div
            className={`text-xs sm:text-sm font-bold truncate ${
              darkMode ? 'text-zinc-100' : 'text-zinc-900'
            }`}
          >
            {item.fullName?.trim() || item.anonymousUserId || 'User-ANON'}
          </div>
          <div className={`text-[11px] ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
            {formatDate(item.createdAt)}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Reference-inspired feedback section: centered summary header, left quote + nav controls,
 * speech-bubble message cards with Google-style "U" avatar below tail, and carousel animation
 * when more than 4 featured items exist.
 */
export default function FeaturedFeedbackSection() {
  const { darkMode } = usePhotoboothStore();
  const { featuredItems, fetchFeaturedFeedback } = useFeedbackStore();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [slidesPerView, setSlidesPerView] = useState(3);
  const touchStartX = useRef(null);

  useEffect(() => {
    fetchFeaturedFeedback();
  }, [fetchFeaturedFeedback]);

  useEffect(() => {
    const updateSlidesPerView = () => {
      if (typeof window === 'undefined') return;
      if (window.innerWidth < 768) {
        setSlidesPerView(1);
      } else if (window.innerWidth < 1280) {
        setSlidesPerView(2);
      } else {
        setSlidesPerView(3);
      }
    };

    updateSlidesPerView();
    window.addEventListener('resize', updateSlidesPerView);
    return () => window.removeEventListener('resize', updateSlidesPerView);
  }, []);

  const count = featuredItems?.length || 0;
  const useCarousel =
    slidesPerView === 1 ? count > 1 : slidesPerView === 2 ? count > 2 : count > 4;

  // Auto-advance carousel when active
  useEffect(() => {
    if (!useCarousel || isPaused) return undefined;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 3500);
    return () => clearInterval(timer);
  }, [useCarousel, isPaused, count]);

  if (!featuredItems || count === 0) {
    return null;
  }

  const avgRating = (
    featuredItems.reduce((sum, item) => sum + (Number(item.rating) || 5), 0) / count
  ).toFixed(1);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + count) % count);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % count);
  };

  // Ordered items starting from activeIndex for smooth carousel view
  const displayedItems = useCarousel
    ? Array.from({ length: count }, (_, i) => featuredItems[(activeIndex + i) % count])
    : featuredItems;

  const progressPct = useCarousel ? ((activeIndex + 1) / count) * 100 : 100;

  return (
    <section id="featured-feedback" className="w-full max-w-6xl mx-auto px-6">
      {/* Centered Header */}
      <div className="text-center max-w-2xl mx-auto mb-14">
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-regular tracking-tight leading-tight">
          Read reviews,
          <span className="block font-bold mt-0.5">
            capture with{' '}
            <span className="bg-gradient-to-r from-sky-400 to-blue-600 bg-clip-text text-transparent">
              confidence
            </span>
            .
          </span>
        </h2>

        <div
          className={`mt-4 inline-flex flex-wrap items-center justify-center gap-2.5 text-xs sm:text-sm ${
            darkMode ? 'text-zinc-300' : 'text-zinc-700'
          }`}
        >
          <span className="font-bold">{avgRating}/5.0</span>
          <span className="inline-flex items-center gap-1 font-bold">
            <GradientStar className="w-4 h-4" />
            <span>Fotobooth</span>
          </span>
          <span className={darkMode ? 'text-zinc-500' : 'text-zinc-400'}>
            Based on {count} featured {count === 1 ? 'review' : 'reviews'}
          </span>
        </div>
      </div>

      {/* Left Quote & Controls + Right Speech-Bubble Cards */}
      <div
        className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-start"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {/* Left Column */}
        <div className="lg:col-span-3 flex flex-col justify-between pt-2">
          <div>
            <div
              className={`text-8xl sm:text-9xl font-serif font-black leading-[0.65] select-none mb-2 ${
                darkMode ? 'text-zinc-700' : 'text-zinc-300'
              }`}
              aria-hidden="true"
            >
              “
            </div>
            <h3
              className={`text-xl sm:text-2xl font-regular leading-snug mt-1 ${
                darkMode ? 'text-zinc-100' : 'text-zinc-900'
              }`}
            >
              What our users are saying
            </h3>
          </div>

          {useCarousel && (
            <div className="flex items-center gap-3 mt-8">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous review"
                className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                  darkMode ? 'text-zinc-400 hover:text-white' : 'text-zinc-500 hover:text-black'
                }`}
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              <div
                className={`h-[2px] flex-1 max-w-[96px] rounded-full overflow-hidden ${
                  darkMode ? 'bg-zinc-800' : 'bg-zinc-200'
                }`}
              >
                <div
                  className={`h-full transition-all duration-300 ${
                    darkMode ? 'bg-white' : 'bg-zinc-900'
                  }`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <button
                type="button"
                onClick={handleNext}
                aria-label="Next review"
                className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                  darkMode ? 'text-zinc-400 hover:text-white' : 'text-zinc-500 hover:text-black'
                }`}
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Right Column: Cards Grid / Responsive Animated Carousel */}
        <div
          className="lg:col-span-9 overflow-hidden py-2 touch-pan-y"
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (!useCarousel || touchStartX.current === null) return;
            const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
            const deltaX = endX - touchStartX.current;
            touchStartX.current = null;
            if (Math.abs(deltaX) > 40) {
              if (deltaX < 0) handleNext();
              else handlePrev();
            }
          }}
        >
          <motion.div
            key={useCarousel ? `${activeIndex}-${slidesPerView}` : 'static'}
            initial={useCarousel ? { opacity: 0.7, x: 24 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className={`grid gap-6 ${
              slidesPerView === 1
                ? 'grid-cols-1'
                : slidesPerView === 2
                  ? 'grid-cols-2'
                  : 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3'
            }`}
          >
            {(useCarousel ? displayedItems.slice(0, slidesPerView) : displayedItems).map((item, idx) => (
              <SpeechBubbleCard
                key={`${item._id || 'fb'}-${idx}`}
                item={item}
                darkMode={darkMode}
              />
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
