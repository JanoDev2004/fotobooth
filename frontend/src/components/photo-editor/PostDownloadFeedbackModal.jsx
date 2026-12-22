import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, X, Send, MessageCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useFeedbackStore } from '../../stores/useFeedbackStore';
import TurnstileWidget, { getTurnstileSiteKey } from '../TurnstileWidget';

/**
 * Anonymous post-download modal prompting users to leave a 1-5 star rating and short message.
 * Automatically assigns a random anonymous User ID on submission.
 */
export default function PostDownloadFeedbackModal({
  isOpen,
  onClose,
  darkMode,
  downloadType = 'with-background'
}) {
  const { submitFeedback } = useFeedbackStore();
  const [rating, setRating] = useState(5);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [fullName, setFullName] = useState('');
  const [message, setMessage] = useState('');
  const [pendingSubmit, setPendingSubmit] = useState(false);
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);

  const executeSubmit = async (token = '') => {
    const saved = await submitFeedback({
      rating,
      fullName,
      message,
      downloadType,
      turnstileToken: token,
    });
    toast.success(
      saved?.fullName
        ? `Thanks, ${saved.fullName}! Feedback submitted.`
        : `Thanks! Submitted anonymously as ${saved?.anonymousUserId || 'User'}`
    );
    setRating(5);
    setFullName('');
    setMessage('');
    setPendingSubmit(false);
    setTurnstileResetKey((prev) => prev + 1);
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (getTurnstileSiteKey()) {
      setPendingSubmit(true);
      return;
    }

    await executeSubmit('');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[80] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.form
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.18 }}
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md rounded-3xl border p-6 space-y-5 shadow-2xl ${
              darkMode
                ? 'bg-[#121318] border-zinc-800 text-zinc-100'
                : 'bg-white border-zinc-200 text-zinc-900'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-blue-500">
                  <MessageCircle className="w-3 h-3" />
                  <span>Quick Feedback</span>
                </span>
                <h2 className="text-lg font-black tracking-tight mt-0.5">
                  How was your experience using the website?
                </h2>
                <p className={`text-[11px] mt-0.5 ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                  Tell us how it went — completely anonymous, no name or email needed.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                  darkMode ? 'hover:bg-zinc-800 text-zinc-400' : 'hover:bg-zinc-100 text-zinc-600'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Star Rating Selector */}
            <div className="flex flex-col items-center gap-2 py-2">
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
                      className="p-1 transition-transform hover:scale-115 active:scale-95 cursor-pointer"
                    >
                      <Star
                        className={`w-8 h-8 transition-colors ${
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
              <span className="text-xs font-bold text-blue-500">{rating} out of 5 stars</span>
            </div>

            {/* Optional Full Name Input */}
            <div className="space-y-1.5">
              <label
                htmlFor="modal-feedback-full-name"
                className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block"
              >
                Full Name (Optional)
              </label>
              <input
                id="modal-feedback-full-name"
                type="text"
                maxLength={80}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your name (leave blank to stay anonymous)"
                className={`w-full px-3.5 py-2.5 rounded-2xl border text-xs outline-none transition-colors ${
                  darkMode
                    ? 'bg-zinc-900 border-zinc-800 focus:border-blue-500 text-zinc-100'
                    : 'bg-zinc-50 border-zinc-200 focus:border-blue-500 text-zinc-900'
                }`}
              />
            </div>

            {/* Message Input */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block">
                Message (Optional)
              </label>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share what your experience was like or how we can improve the website..."
                className={`w-full px-3.5 py-2.5 rounded-2xl border text-xs outline-none resize-none transition-colors ${
                  darkMode
                    ? 'bg-zinc-900 border-zinc-800 focus:border-blue-500 text-zinc-100'
                    : 'bg-zinc-50 border-zinc-200 focus:border-blue-500 text-zinc-900'
                }`}
              />
            </div>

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

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                disabled={pendingSubmit}
                className={`px-4 py-2 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                  darkMode ? 'text-zinc-400 hover:bg-zinc-800' : 'text-zinc-600 hover:bg-zinc-100'
                }`}
              >
                Maybe Later
              </button>
              <button
                type="submit"
                disabled={pendingSubmit}
                className="px-5 py-2.5 rounded-full text-xs font-black bg-gradient-to-r from-sky-400 to-blue-600 hover:from-sky-500 hover:to-blue-700 text-white shadow-md shadow-blue-500/25 flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{pendingSubmit ? 'Verifying...' : 'Submit Feedback'}</span>
              </button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
