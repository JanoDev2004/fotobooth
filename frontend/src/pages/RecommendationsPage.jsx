import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Star, Send, CheckCircle2, Sparkles, MessageSquare, ImagePlus, FileText, X, Lightbulb } from 'lucide-react';
import toast from 'react-hot-toast';
import { usePhotoboothStore } from '../stores/usePhotoboothStore';
import { useFeedbackStore } from '../stores/useFeedbackStore';
import { formatDate } from '../utils/dateFormat';
import TurnstileWidget, { getTurnstileSiteKey } from '../components/TurnstileWidget';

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

function GradientStar({ className = 'w-4 h-4', active = true, darkMode = false }) {
  if (!active) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <polygon
          fill={darkMode ? '#3f3f46' : '#d4d4d8'}
          points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="rec-star-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#2563eb" />
        </linearGradient>
      </defs>
      <polygon
        fill="url(#rec-star-grad)"
        points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"
      />
    </svg>
  );
}

/**
 * Anonymous Feedback & Recommendations page:
 * Allows users to submit anonymous ratings/messages (with Turnstile) and displays
 * only admin-featured feedback in speech-bubble cards with "U" avatars.
 */
export default function RecommendationsPage() {
  const { darkMode } = usePhotoboothStore();
  const { featuredItems, fetchFeaturedFeedback, submitFeedback } = useFeedbackStore();

  useEffect(() => {
    fetchFeaturedFeedback();
  }, [fetchFeaturedFeedback]);

  const [activeTab, setActiveTab] = useState('rate'); // 'rate' | 'recommend'
  const [rating, setRating] = useState(5);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [fullName, setFullName] = useState('');
  const [message, setMessage] = useState('');
  const [attachmentFile, setAttachmentFile] = useState(null);
  const [attachmentPreviewUrl, setAttachmentPreviewUrl] = useState('');
  const [lastSubmittedId, setLastSubmittedId] = useState('');
  const [pendingSubmit, setPendingSubmit] = useState(false);
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const fileInputRef = useRef(null);

  const handleAttachmentChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const allowed = [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/gif',
      'image/avif',
      'image/svg+xml',
      'application/pdf',
    ];
    if (!allowed.includes(file.type)) {
      toast.error('Please upload an image (JPG, PNG, WebP, GIF, SVG) or PDF file.');
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      toast.error('File size must be under 15 MB.');
      return;
    }

    setAttachmentFile(file);
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (typeof ev.target?.result === 'string') {
          setAttachmentPreviewUrl(ev.target.result);
        }
      };
      reader.readAsDataURL(file);
    } else {
      setAttachmentPreviewUrl('');
    }
  };

  const clearAttachment = () => {
    setAttachmentFile(null);
    setAttachmentPreviewUrl('');
  };

  const executeSubmit = async (token = '') => {
    const isRecommend = activeTab === 'recommend';
    const saved = await submitFeedback({
      rating: isRecommend ? 5 : rating,
      fullName,
      message,
      downloadType: isRecommend ? 'recommendation' : 'website',
      turnstileToken: token,
      attachmentFile: isRecommend ? attachmentFile : null,
      attachmentPreviewUrl: isRecommend ? attachmentPreviewUrl : '',
    });

    toast.success(
      isRecommend
        ? 'Recommendation sent to admin!'
        : saved?.fullName
          ? `Submitted as ${saved.fullName}!`
          : `Submitted anonymously as ${saved?.anonymousUserId || 'User'}!`
    );
    setLastSubmittedId(saved?.fullName || saved?.anonymousUserId || '');
    setRating(5);
    setFullName('');
    setMessage('');
    clearAttachment();
    setPendingSubmit(false);
    setTurnstileResetKey((prev) => prev + 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) {
      toast.error('Please type a short message or recommendation.');
      return;
    }

    if (getTurnstileSiteKey()) {
      setPendingSubmit(true);
      return;
    }

    await executeSubmit('');
  };

  const featuredCount = featuredItems?.length || 0;
  const avgRating = featuredCount
    ? (
        featuredItems.reduce((sum, item) => sum + (Number(item.rating) || 5), 0) /
        featuredCount
      ).toFixed(1)
    : '5.0';

  return (
    <div className="min-h-screen pt-14 pb-20 px-6 relative overflow-x-clip">
      <div className="max-w-6xl mx-auto relative z-10 space-y-14">
        {/* Editorial Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3 mt-8">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-medium tracking-tight leading-tight">
            Share your thoughts,
            <span className="block font-bold mt-0.5">help us make it better.</span>
          </h1>

          <p className={`text-xs sm:text-sm max-w-lg mx-auto leading-relaxed ${darkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
            Pick a star rating and leave a quick note — every submission stays 100% anonymous with an auto-generated User ID.
          </p>

          {featuredCount > 0 && (
            <div
              className={`pt-1 inline-flex flex-wrap items-center justify-center gap-2.5 text-xs sm:text-sm ${
                darkMode ? 'text-zinc-300' : 'text-zinc-700'
              }`}
            >
              <span className="font-bold">{avgRating}/5.0</span>
              <span className="inline-flex items-center gap-1 font-bold">
                <GradientStar className="w-4 h-4" />
                <span>Fotobooth</span>
              </span>
              <span className={darkMode ? 'text-zinc-500' : 'text-zinc-400'}>
                Based on {featuredCount} featured {featuredCount === 1 ? 'review' : 'reviews'}
              </span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Clean Minimalist Feedback Form */}
          <motion.form
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            onSubmit={handleSubmit}
            className={`lg:col-span-5 rounded-3xl border p-6 sm:p-7 space-y-6 ${
              darkMode
                ? 'bg-zinc-900/90 border-zinc-800 text-zinc-100 shadow-xl'
                : 'bg-white border-zinc-200/90 text-zinc-900 shadow-[0_12px_36px_rgba(0,0,0,0.06)]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-extrabold tracking-tight">
                  {activeTab === 'rate' ? 'Rate Web App' : 'Recommend Idea'}
                </h2>
                <p className={`text-xs mt-0.5 ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                  {activeTab === 'rate'
                    ? 'No name or email required.'
                    : 'Suggest a photostrip, frame, or feature with an optional image/file.'}
                </p>
              </div>
            </div>

            {/* Mode Switcher Tabs: Rate Web App vs Recommend Idea */}
            <div
              className={`grid grid-cols-2 gap-1.5 p-1 rounded-2xl border ${
                darkMode
                  ? 'bg-zinc-950/70 border-zinc-800'
                  : 'bg-zinc-100/80 border-zinc-200/80'
              }`}
            >
              <button
                type="button"
                onClick={() => setActiveTab('rate')}
                className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'rate'
                    ? 'bg-gradient-to-r from-sky-400 to-blue-600 text-white shadow-sm'
                    : darkMode
                      ? 'text-zinc-400 hover:text-zinc-200'
                      : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                <Star className="w-3.5 h-3.5" />
                <span>Rate Web App</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('recommend')}
                className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'recommend'
                    ? 'bg-gradient-to-r from-sky-400 to-blue-600 text-white shadow-sm'
                    : darkMode
                      ? 'text-zinc-400 hover:text-zinc-200'
                      : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                <Lightbulb className="w-3.5 h-3.5" />
                <span>Recommend Idea</span>
              </button>
            </div>

            {activeTab === 'rate' && (
              <div className="space-y-2">
                <label
                  className={`text-[11px] font-bold uppercase tracking-wider block ${
                    darkMode ? 'text-zinc-400' : 'text-zinc-500'
                  }`}
                >
                  Star Rating ({rating}/5)
                </label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = star <= (hoveredRating || rating);
                    return (
                      <button
                        key={star}
                        type="button"
                        onMouseEnter={() => setHoveredRating(star)}
                        onMouseLeave={() => setHoveredRating(0)}
                        onClick={() => setRating(star)}
                        aria-label={`Rate ${star} stars`}
                        className="p-1 cursor-pointer transition-transform hover:scale-110 active:scale-95"
                      >
                        <GradientStar
                          className="w-7 h-7 transition-transform"
                          active={active}
                          darkMode={darkMode}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <label
                htmlFor="feedback-full-name"
                className={`text-[11px] font-bold uppercase tracking-wider block ${
                  darkMode ? 'text-zinc-400' : 'text-zinc-500'
                }`}
              >
                Full Name (Optional)
              </label>
              <input
                id="feedback-full-name"
                type="text"
                maxLength={80}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your name (leave blank to stay anonymous)"
                className={`w-full px-4 py-2.5 rounded-2xl border text-sm outline-none transition-colors ${
                  darkMode
                    ? 'bg-zinc-950/70 border-zinc-800 focus:border-zinc-500 text-zinc-100 placeholder-zinc-500'
                    : 'bg-zinc-50/70 border-zinc-200 focus:border-zinc-400 text-zinc-900 placeholder-zinc-400'
                }`}
              />
            </div>

            <div className="space-y-2">
              <label
                className={`text-[11px] font-bold uppercase tracking-wider block ${
                  darkMode ? 'text-zinc-400' : 'text-zinc-500'
                }`}
              >
                {activeTab === 'rate' ? 'Your Message *' : 'Description *'}
              </label>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={
                  activeTab === 'rate'
                    ? 'Let us know how your photobooth experience was...'
                    : 'Describe the photostrip, frame, sticker, or feature you want to recommend...'
                }
                className={`w-full px-4 py-3 rounded-2xl border text-sm outline-none resize-none transition-colors ${
                  darkMode
                    ? 'bg-zinc-950/70 border-zinc-800 focus:border-zinc-500 text-zinc-100 placeholder-zinc-500'
                    : 'bg-zinc-50 border-zinc-200 focus:border-zinc-400 text-zinc-900 placeholder-zinc-400'
                }`}
              />
            </div>

            {activeTab === 'recommend' && (
              <div className="space-y-2">
              <label
                className={`text-[11px] font-bold uppercase tracking-wider block ${
                  darkMode ? 'text-zinc-400' : 'text-zinc-500'
                }`}
              >
                Reference Image / File (Optional)
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/avif,image/svg+xml,application/pdf"
                onChange={handleAttachmentChange}
                className="hidden"
              />

              {!attachmentFile ? (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className={`w-full px-4 py-3 rounded-2xl border border-dashed text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    darkMode
                      ? 'bg-zinc-950/40 border-zinc-700 hover:border-blue-500/60 text-zinc-400 hover:text-zinc-200'
                      : 'bg-zinc-50/70 border-zinc-300 hover:border-blue-500 text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  <ImagePlus className="w-4 h-4 text-blue-500" />
                  <span>Attach photostrip inspiration, image, or PDF (max 15 MB)</span>
                </button>
              ) : (
                <div
                  className={`flex items-center justify-between gap-3 p-2.5 rounded-2xl border ${
                    darkMode
                      ? 'bg-zinc-950/60 border-zinc-800 text-zinc-200'
                      : 'bg-zinc-50 border-zinc-200 text-zinc-800'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {attachmentPreviewUrl ? (
                      <img
                        src={attachmentPreviewUrl}
                        alt="Recommendation preview"
                        className="w-12 h-12 rounded-xl object-cover shrink-0 border border-zinc-700/40"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-blue-500/15 text-blue-500 flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate">{attachmentFile.name}</p>
                      <p className={`text-[11px] ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                        {(attachmentFile.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={clearAttachment}
                    aria-label="Remove attachment"
                    className={`p-1.5 rounded-full transition-colors cursor-pointer shrink-0 ${
                      darkMode ? 'hover:bg-zinc-800 text-zinc-400' : 'hover:bg-zinc-200 text-zinc-600'
                    }`}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
              </div>
            )}

            {pendingSubmit && (
              <TurnstileWidget
                darkMode={darkMode}
                resetKey={turnstileResetKey}
                onVerify={(token) => executeSubmit(token)}
                onExpire={() => {
                  setPendingSubmit(false);
                  toast.error('Security verification expired. Please try again.');
                }}
                onError={() => {
                  setPendingSubmit(false);
                  toast.error('Security verification failed to load.');
                }}
              />
            )}

            <button
              type="submit"
              disabled={pendingSubmit}
              className="w-full py-3.5 rounded-full font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50 disabled:cursor-not-allowed bg-gradient-to-r from-sky-400 to-blue-600 hover:from-sky-500 hover:to-blue-700 text-white shadow-lg shadow-blue-500/25"
            >
              <Send className="w-4 h-4" />
              <span>{pendingSubmit ? 'Verifying & Submitting...' : 'Submit Anonymously'}</span>
            </button>
          </motion.form>

          {/* Right: Featured Feedback Only (Speech Bubbles + Google-style "U" Avatars) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                Featured Reviews ({featuredCount})
              </h2>
            </div>

            {featuredCount === 0 ? (
              <div
                className={`rounded-3xl border p-10 text-center text-sm ${
                  darkMode
                    ? 'bg-zinc-900/60 border-zinc-800 text-zinc-400'
                    : 'bg-white border-zinc-200 text-zinc-500'
                }`}
              >
                No featured feedback yet. Be the first to share your experience!
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {featuredItems.map((item, idx) => {
                  const avatarBg = getAvatarColor(item._id || item.anonymousUserId || 'U');

                  return (
                    <motion.div
                      key={item._id || idx}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.04 }}
                      className="flex flex-col h-full"
                    >
                      {/* Speech Bubble */}
                      <div
                        className={`relative flex-1 rounded-2xl p-6 border flex flex-col justify-between gap-5 ${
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

                      {/* Google-style avatar + Name/User ID + Date */}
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
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
