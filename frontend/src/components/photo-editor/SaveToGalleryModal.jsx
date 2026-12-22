import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CloudUpload, ShieldCheck, FileText, X, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';

/**
 * Permission & Consent Modal shown before saving a finalized photostrip to the database/cloud
 * for potential display in the Homepage Hero gallery.
 */
export default function SaveToGalleryModal({
  isOpen,
  onClose,
  onConfirm,
  isSaving,
  darkMode,
}) {
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [agreed, setAgreed] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!agreed || isSaving) return;
    await onConfirm({
      title: title.trim() || 'Community Shot',
      caption: caption.trim() || 'Captured on Foto Booth',
      authorName: authorName.trim() || 'Anonymous',
      agreedToTerms: agreed,
    });
    setTitle('');
    setCaption('');
    setAuthorName('');
    setAgreed(false);
  };

  const inputClass = `w-full px-3.5 py-2.5 rounded-xl border text-xs outline-none transition-colors ${
    darkMode
      ? 'bg-zinc-900 border-zinc-800 focus:border-sky-500/60 text-zinc-100 placeholder:text-zinc-500'
      : 'bg-zinc-50 border-zinc-200 focus:border-blue-500/60 text-zinc-900 placeholder:text-zinc-400'
  }`;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[90] bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => !isSaving && onClose()}
        >
          <motion.form
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.18 }}
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-lg rounded-3xl border p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto ${
              darkMode
                ? 'bg-[#121318] border-zinc-800 text-zinc-100'
                : 'bg-white border-zinc-200 text-zinc-900'
            }`}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-blue-500">
                  <CloudUpload className="w-3.5 h-3.5" />
                  <span>Save to Cloud Gallery</span>
                </span>
                <h2 className="text-lg font-black tracking-tight mt-0.5">
                  Permission to Store &amp; Feature
                </h2>
                <p className={`text-xs mt-1 leading-relaxed ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                  Before saving your photostrip to our cloud database, please review what will happen and confirm your agreement.
                </p>
              </div>
              <button
                type="button"
                disabled={isSaving}
                onClick={onClose}
                aria-label="Close modal"
                className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                  darkMode ? 'hover:bg-zinc-800 text-zinc-400' : 'hover:bg-zinc-100 text-zinc-600'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* What Will Happen Notice */}
            <div
              className={`rounded-2xl p-3.5 border text-xs space-y-2 ${
                darkMode
                  ? 'bg-zinc-900/80 border-zinc-800 text-zinc-300'
                  : 'bg-sky-50/70 border-sky-200/80 text-zinc-700'
              }`}
            >
              <p className="font-bold text-blue-500">What happens when you save:</p>
              <ul className="list-disc pl-4 space-y-1 text-[11px] leading-relaxed">
                <li>Your finalized 9:16 photostrip image is uploaded securely to our cloud storage and saved in our database.</li>
                <li>It remains hidden from the public until an admin reviews and enables it for the Homepage Hero gallery.</li>
                <li>You may request removal anytime via our Contact page.</li>
              </ul>
            </div>

            {/* Optional Metadata */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block">
                  Title (Optional)
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Smile!"
                  className={inputClass}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block">
                  Your Name (Optional)
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Anonymous"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block">
                Caption (Optional)
              </label>
              <input
                type="text"
                maxLength={100}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="e.g., Captured on Foto Booth"
                className={inputClass}
              />
            </div>

            {/* Explicit Agreement Checkbox */}
            <label className="flex items-start gap-2.5 text-xs cursor-pointer select-none pt-1">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-0.5 accent-blue-500 shrink-0 w-4 h-4 cursor-pointer"
              />
              <span className={darkMode ? 'text-zinc-300' : 'text-zinc-700'}>
                I understand what will happen and agree to the{' '}
                <Link to="/privacy" target="_blank" className="text-blue-500 font-semibold hover:underline">
                  Privacy Policy
                </Link>{' '}
                and{' '}
                <Link to="/terms" target="_blank" className="text-blue-500 font-semibold hover:underline">
                  Terms of Use
                </Link>
                , granting permission to store and display my photostrip.
              </span>
            </label>

            {/* Actions */}
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={isSaving}
                onClick={onClose}
                className={`px-4 py-2.5 rounded-full text-xs font-bold border cursor-pointer disabled:opacity-50 ${
                  darkMode
                    ? 'border-zinc-700 text-zinc-300 hover:bg-zinc-800'
                    : 'border-zinc-300 text-zinc-700 hover:bg-zinc-100'
                }`}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!agreed || isSaving}
                className="px-5 py-2.5 rounded-full text-xs font-black bg-gradient-to-r from-sky-400 to-blue-600 hover:from-sky-500 hover:to-blue-700 text-white shadow-md shadow-blue-500/25 flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <CloudUpload className="w-3.5 h-3.5" />
                    <span>Agree &amp; Save</span>
                  </>
                )}
              </button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
