import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Star, Send, MessageSquareHeart, CheckCircle2, MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';
import { usePhotoboothStore } from '../stores/usePhotoboothStore';
import { useFeedbackStore } from '../stores/useFeedbackStore';
import { formatDate } from '../utils/dateFormat';
import TurnstileWidget, { getTurnstileSiteKey } from '../components/TurnstileWidget';

/**
 * Anonymous Feedback & Recommendations page (Rating + Message only, auto-generated random User ID).
 */
export default function RecommendationsPage() {
  const { darkMode } = usePhotoboothStore();
  const { feedbackItems, fetchFeedback, submitFeedback } = useFeedbackStore();

  useEffect(() => {
    fetchFeedback();
  }, [fetchFeedback]);

  const [rating, setRating] = useState(5);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [message, setMessage] = useState('');
  const [lastSubmittedId, setLastSubmittedId] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [turnstileActive, setTurnstileActive] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) {
      toast.error('Please type a short message or recommendation.');
      return;
    }

    if (getTurnstileSiteKey() && !turnstileToken) {
      if (!turnstileActive) setTurnstileActive(true);
      toast.error('Please complete the security verification.');
      return;
    }

    const saved = await submitFeedback({
      rating,
      message,
      downloadType: 'website',
      turnstileToken,
    });

    toast.success(`Submitted anonymously as ${saved?.anonymousUserId || 'User'}!`);
    setLastSubmittedId(saved?.anonymousUserId || '');
    setRating(5);
    setMessage('');
    setTurnstileToken('');
    setTurnstileResetKey((prev) => prev + 1);
    setTurnstileActive(false);
  };

  return (
    <div className="min-h-screen pt-12 pb-16 px-4 relative overflow-x-clip">
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div
          className={`absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[780px] h-[520px] rounded-full blur-[160px] ${
            darkMode ? 'bg-blue-600/20' : 'bg-sky-400/20'
          }`}
        />
      </div>

      <div className="max-w-5xl mx-auto relative z-10 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-widest bg-blue-500/12 text-blue-500">
            <MessageSquareHeart className="w-3.5 h-3.5" />
            <span>Anonymous Website Feedback</span>
          </span>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
            Rate & Share Recommendations
          </h1>
          <p className={`text-xs sm:text-sm ${darkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
            Just pick a star rating and leave a quick message — every submission stays 100% anonymous with an auto-generated random User ID.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Rate + Message Only Form */}
          <motion.form
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            onSubmit={handleSubmit}
            className={`lg:col-span-5 rounded-3xl border p-6 space-y-5 shadow-xl backdrop-blur-md ${
              darkMode ? 'bg-[#121318]/90 border-zinc-800' : 'bg-white/95 border-zinc-200'
            }`}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold tracking-tight">Leave Feedback</h2>
              {lastSubmittedId && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-500">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {lastSubmittedId}
                </span>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block">
                Star Rating ({rating}/5)
              </label>
              <div className="flex items-center gap-2">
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
                      className="p-1 cursor-pointer transition-transform hover:scale-110"
                    >
                      <Star
                        className={`w-7 h-7 transition-colors ${
                          active
                            ? 'fill-sky-400 text-blue-500'
                            : darkMode
                            ? 'text-zinc-700'
                            : 'text-zinc-300'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block">
                Your Message *
              </label>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => {
                  const val = e.target.value;
                  setMessage(val);
                  if (val.trim().length > 0 && !turnstileActive) {
                    setTurnstileActive(true);
                  }
                }}
                placeholder="Share a suggestion or let us know how your photobooth experience was..."
                className={`w-full px-3.5 py-2.5 rounded-2xl border text-xs outline-none resize-none transition-colors ${
                  darkMode
                    ? 'bg-zinc-900 border-zinc-800 focus:border-blue-500 text-zinc-100'
                    : 'bg-zinc-50 border-zinc-200 focus:border-blue-500 text-zinc-900'
                }`}
              />
            </div>

            {turnstileActive && (
              <TurnstileWidget
                darkMode={darkMode}
                resetKey={turnstileResetKey}
                onVerify={(token) => setTurnstileToken(token)}
                onExpire={() => setTurnstileToken('')}
                onError={() => {
                  setTurnstileToken('');
                  toast.error('Security verification failed to load.');
                }}
              />
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-full bg-gradient-to-r from-sky-400 to-blue-600 hover:from-sky-500 hover:to-blue-700 text-white font-black text-xs sm:text-sm shadow-lg shadow-blue-500/30 flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <Send className="w-4 h-4" />
              <span>Submit Anonymously</span>
            </button>
          </motion.form>

          {/* Recent Anonymous Feedback Table/List */}
          <div className="lg:col-span-7 space-y-3">
            <h2 className="text-base font-extrabold tracking-tight flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-blue-500" />
              <span>Recent User Ratings ({feedbackItems.length})</span>
            </h2>

            {feedbackItems.length === 0 ? (
              <div
                className={`rounded-3xl border p-8 text-center text-xs ${
                  darkMode ? 'bg-[#121318]/80 border-zinc-800 text-zinc-400' : 'bg-white border-zinc-200 text-zinc-500'
                }`}
              >
                No feedback submitted yet.
              </div>
            ) : (
              <div className="space-y-3">
                {feedbackItems.slice(0, 20).map((item) => (
                  <div
                    key={item._id}
                    className={`rounded-2xl border p-4 space-y-2 ${
                      darkMode ? 'bg-[#121318]/90 border-zinc-800' : 'bg-white border-zinc-200 shadow-xs'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-lg font-mono text-[11px] font-bold bg-blue-500/12 text-blue-500">
                        {item.anonymousUserId || 'User-ANON'}
                      </span>
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: item.rating || 5 }).map((_, idx) => (
                          <Star key={idx} className="w-3.5 h-3.5 fill-sky-400 text-blue-500" />
                        ))}
                      </div>
                    </div>

                    {item.message && (
                      <p className={`text-xs leading-relaxed ${darkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>
                        {item.message}
                      </p>
                    )}

                    <p className={`text-[10px] ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
                      {formatDate(item.createdAt)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
