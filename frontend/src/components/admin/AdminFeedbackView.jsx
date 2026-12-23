import React, { useEffect, useMemo, useState } from 'react';
import { MessageSquareHeart, Star, Trash2, Search, RefreshCw, FileText, Download, X, Eye, Lightbulb } from 'lucide-react';
import toast from 'react-hot-toast';
import { useFeedbackStore } from '../../stores/useFeedbackStore';
import { formatDate } from '../../utils/dateFormat';

const STATUS_OPTIONS = ['unread', 'read'];

function normalizeFeedbackStatus(status) {
  return status === 'read' || status === 'reviewed' || status === 'planned' || status === 'resolved'
    ? 'read'
    : 'unread';
}

const DOWNLOAD_LABELS = {
  'with-background': 'With Background',
  'strip-only': 'Strip Only',
  website: 'Website',
  recommendation: 'Recommendation'
};

/**
 * Admin table view displaying anonymous feedback entries with system-generated User IDs,
 * star ratings, messages, download source, review status, and delete actions.
 */
export default function AdminFeedbackView({ darkMode }) {
  const {
    feedbackItems,
    fetchFeedback,
    updateFeedbackStatus,
    toggleFeaturedFeedback,
    deleteFeedback
  } = useFeedbackStore();
  const [activeTab, setActiveTab] = useState('ratings'); // 'ratings' | 'recommendations'
  const [statusFilter, setStatusFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [previewAttachment, setPreviewAttachment] = useState(null);

  useEffect(() => {
    fetchFeedback();
  }, [fetchFeedback]);

  const cardClass = darkMode
    ? 'bg-[#16171d] border-zinc-800 text-zinc-100'
    : 'bg-white border-stone-200/80 text-zinc-900 shadow-xs';

  const inputClass = darkMode
    ? 'bg-zinc-900 border-zinc-800 focus:border-blue-500 text-zinc-100'
    : 'bg-zinc-50 border-zinc-200 focus:border-blue-500 text-zinc-900';

  const filtered = useMemo(() => {
    return feedbackItems.filter((item) => {
      const isRec = item.downloadType === 'recommendation';
      if (activeTab === 'recommendations' && !isRec) return false;
      if (activeTab === 'ratings' && isRec) return false;

      const normalizedStatus = normalizeFeedbackStatus(item.status);
      if (statusFilter !== 'all' && normalizedStatus !== statusFilter) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        return (
          item.anonymousUserId?.toLowerCase().includes(q) ||
          item.fullName?.toLowerCase().includes(q) ||
          item.message?.toLowerCase().includes(q) ||
          item.attachmentName?.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [feedbackItems, activeTab, statusFilter, query]);

  const counts = useMemo(() => {
    const map = {
      total: feedbackItems.length,
      ratingsCount: 0,
      recommendationsCount: 0,
      unread: 0,
      read: 0,
      featured: 0,
      avgRating: '—',
    };
    let ratingSum = 0;
    for (const f of feedbackItems) {
      const isRec = f.downloadType === 'recommendation';
      if (isRec) map.recommendationsCount += 1;
      else {
        map.ratingsCount += 1;
        ratingSum += Number(f.rating) || 5;
      }
      if (normalizeFeedbackStatus(f.status) === 'unread') map.unread += 1;
      else map.read += 1;
      if (f.isFeatured) map.featured += 1;
    }
    if (map.ratingsCount > 0) {
      map.avgRating = (ratingSum / map.ratingsCount).toFixed(1);
    }
    return map;
  }, [feedbackItems]);

  return (
    <div className="space-y-6">
      {/* Header + Stats */}
      <div className={`p-6 rounded-2xl border space-y-4 ${cardClass}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-blue-500 text-xs font-black uppercase tracking-wider mb-1">
              <MessageSquareHeart className="w-4 h-4" />
              <span>Anonymous Post-Download Feedback</span>
            </div>
            <h2 className="text-xl font-bold">User Ratings & Messages Table</h2>
            <p className={`text-xs mt-0.5 ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
              Collected anonymously after users download their photostrips (auto-assigned random User IDs).
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-bold flex-wrap">
            <span className="px-3 py-1 rounded-full bg-blue-500/12 text-blue-500">
              Total: {counts.total}
            </span>
            <span className="px-3 py-1 rounded-full bg-sky-500/12 text-sky-400">
              Avg: ★ {counts.avgRating}
            </span>
            <span className="px-3 py-1 rounded-full bg-amber-500/12 text-amber-500">
              Unread: {counts.unread}
            </span>
            <span className="px-3 py-1 rounded-full bg-emerald-500/12 text-emerald-500">
              Read: {counts.read}
            </span>
            <span className="px-3 py-1 rounded-full bg-indigo-500/12 text-indigo-400">
              Featured: {counts.featured}
            </span>
            <button
              type="button"
              onClick={() => {
                fetchFeedback();
                toast.success('Feedback refreshed');
              }}
              className="px-3 py-1 rounded-full bg-blue-500/12 hover:bg-blue-500/20 text-blue-500 flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Primary Section Tabs: Ratings & Feedback vs Recommendations */}
        <div
          className={`grid grid-cols-2 sm:inline-flex w-full sm:w-auto p-1 rounded-2xl border gap-1 ${
            darkMode ? 'bg-zinc-950/70 border-zinc-800' : 'bg-zinc-100/80 border-zinc-200/80'
          }`}
        >
          <button
            type="button"
            onClick={() => setActiveTab('ratings')}
            className={`px-2.5 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'ratings'
                ? 'bg-gradient-to-r from-sky-400 to-blue-600 text-white shadow-sm'
                : darkMode
                  ? 'text-zinc-400 hover:text-zinc-200'
                  : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <Star className="w-3.5 h-3.5 shrink-0" />
            <span>
              Ratings<span className="hidden sm:inline"> &amp; Feedback</span> ({counts.ratingsCount})
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('recommendations')}
            className={`px-2.5 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'recommendations'
                ? 'bg-gradient-to-r from-sky-400 to-blue-600 text-white shadow-sm'
                : darkMode
                  ? 'text-zinc-400 hover:text-zinc-200'
                  : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5 shrink-0" />
            <span>Recommendations ({counts.recommendationsCount})</span>
          </button>
        </div>

        {/* Filter & Search Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {['all', ...STATUS_OPTIONS].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold capitalize cursor-pointer transition-colors ${
                  statusFilter === st
                    ? 'bg-gradient-to-r from-sky-400 to-blue-600 text-white'
                    : darkMode
                    ? 'bg-zinc-900 text-zinc-400 hover:text-zinc-200'
                    : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search User ID or message..."
              className={`w-full pl-8 pr-3 py-2 rounded-xl border text-xs outline-none ${inputClass}`}
            />
          </div>
        </div>
      </div>

      {/* Content Area: Ratings Table vs Recommendations Visual Grid */}
      {activeTab === 'recommendations' ? (
        <div className={`p-5 rounded-2xl border ${cardClass}`}>
          {filtered.length === 0 ? (
            <p className="text-xs text-zinc-400 py-8 text-center">
              No recommendations match your current filter.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filtered.map((item) => {
                const currentStatus = normalizeFeedbackStatus(item.status);
                const nextStatus = currentStatus === 'unread' ? 'read' : 'unread';
                const isPdf = item.attachmentType === 'application/pdf';

                return (
                  <div
                    key={item._id}
                    className={`rounded-2xl border overflow-hidden flex flex-col justify-between ${
                      darkMode ? 'bg-zinc-900/60 border-zinc-800' : 'bg-zinc-50/70 border-zinc-200'
                    }`}
                  >
                    {/* Submitted Image / File Display */}
                    {item.attachmentUrl && (
                      isPdf ? (
                        <a
                          href={item.attachmentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          download={item.attachmentName || 'recommendation.pdf'}
                          className={`flex items-center justify-center gap-2 py-8 px-4 border-b transition-colors ${
                            darkMode
                              ? 'bg-zinc-950/60 border-zinc-800 text-sky-400 hover:bg-zinc-950'
                              : 'bg-sky-50/70 border-zinc-200 text-blue-600 hover:bg-sky-100/70'
                          }`}
                        >
                          <FileText className="w-6 h-6" />
                          <span className="text-xs font-bold truncate max-w-[200px]">
                            {item.attachmentName || 'Download PDF'}
                          </span>
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewAttachment({
                              url: item.attachmentUrl,
                              name: item.attachmentName || 'Recommended image',
                            })
                          }
                          className={`relative w-full h-52 overflow-hidden border-b group cursor-pointer ${
                            darkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-zinc-100 border-zinc-200'
                          }`}
                          title="Click to view full image"
                        >
                          <img
                            src={item.attachmentUrl}
                            alt={item.attachmentName || 'Recommended photostrip'}
                            className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                          />
                          <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-black/70 text-white backdrop-blur-xs">
                            <Eye className="w-3 h-3" />
                            <span>View Full</span>
                          </span>
                        </button>
                      )
                    )}

                    <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            {item.fullName?.trim() && (
                              <span className="text-xs font-bold truncate">{item.fullName}</span>
                            )}
                            <span className="px-2 py-0.5 rounded-lg font-mono font-bold text-[10px] bg-blue-500/12 text-blue-500 shrink-0">
                              {item.anonymousUserId || 'User-ANON'}
                            </span>
                          </div>
                          <span className="text-[11px] text-zinc-400 shrink-0">
                            {formatDate(item.createdAt)}
                          </span>
                        </div>

                        <p className={`text-xs leading-relaxed whitespace-pre-wrap ${darkMode ? 'text-zinc-200' : 'text-zinc-800'}`}>
                          {item.message || 'No description provided.'}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-zinc-500/15">
                        <button
                          type="button"
                          onClick={() => {
                            updateFeedbackStatus(item._id, { status: nextStatus });
                            toast.success(`Marked as ${nextStatus}`);
                          }}
                          className={`px-3 py-1 rounded-full text-[11px] font-bold capitalize cursor-pointer transition-colors ${
                            currentStatus === 'unread'
                              ? 'bg-amber-500/15 text-amber-500 hover:bg-amber-500/25'
                              : 'bg-emerald-500/15 text-emerald-500 hover:bg-emerald-500/25'
                          }`}
                        >
                          {currentStatus}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            deleteFeedback(item._id);
                            toast.success('Recommendation deleted');
                          }}
                          title="Delete recommendation"
                          className="p-1.5 rounded-lg bg-rose-500/12 hover:bg-rose-500/20 text-rose-500 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className={`p-5 rounded-2xl border overflow-hidden ${cardClass}`}>
        {filtered.length === 0 ? (
          <p className="text-xs text-zinc-400 py-8 text-center">
            No feedback entries match your current filter.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr
                  className={`border-b text-[11px] uppercase tracking-wider ${
                    darkMode ? 'border-zinc-800 text-zinc-400' : 'border-zinc-200 text-zinc-500'
                  }`}
                >
                  <th className="py-3 pr-4">User ID</th>
                  <th className="py-3 px-3">Rating</th>
                  <th className="py-3 px-3">Message</th>
                  <th className="py-3 px-3">Source</th>
                  <th className="py-3 px-3">Submitted</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Home Page</th>
                  <th className="py-3 pl-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${darkMode ? 'divide-zinc-800' : 'divide-zinc-200/70'}`}>
                {filtered.map((item) => (
                  <tr key={item._id} className={darkMode ? 'hover:bg-zinc-900/40' : 'hover:bg-zinc-50/70'}>
                    <td className="py-3.5 pr-4 whitespace-nowrap">
                      <div className="flex flex-col gap-0.5">
                        {item.fullName?.trim() && (
                          <span className="text-xs font-bold">
                            {item.fullName}
                          </span>
                        )}
                        <span className="px-2.5 py-1 rounded-lg font-mono font-bold text-[11px] bg-blue-500/12 text-blue-500 w-fit">
                          {item.anonymousUserId || 'User-ANON'}
                        </span>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star
                            key={idx}
                            className={`w-3.5 h-3.5 ${
                              idx < (item.rating || 0)
                                ? 'fill-sky-400 text-blue-500'
                                : darkMode
                                ? 'text-zinc-700'
                                : 'text-zinc-300'
                            }`}
                          />
                        ))}
                      </div>
                    </td>

                    <td className="py-3.5 px-3 max-w-md">
                      {item.message ? (
                        <p className={`leading-relaxed ${darkMode ? 'text-zinc-200' : 'text-zinc-800'}`}>
                          {item.message}
                        </p>
                      ) : (
                        <span className="italic text-zinc-400">No message (rating only)</span>
                      )}

                      {item.attachmentUrl && (
                        <div className="mt-2">
                          {item.attachmentType === 'application/pdf' ? (
                            <a
                              href={item.attachmentUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              download={item.attachmentName || 'recommendation.pdf'}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-colors ${
                                darkMode
                                  ? 'bg-zinc-900 border-zinc-700 text-sky-400 hover:bg-zinc-800'
                                  : 'bg-sky-50 border-sky-200 text-blue-600 hover:bg-sky-100'
                              }`}
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span className="truncate max-w-[180px]">{item.attachmentName || 'View PDF'}</span>
                            </a>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewAttachment({
                                  url: item.attachmentUrl,
                                  name: item.attachmentName || 'Recommended image',
                                })
                              }
                              className={`group inline-flex items-center gap-2 p-1.5 pr-2.5 rounded-xl border transition-colors cursor-pointer ${
                                darkMode
                                  ? 'bg-zinc-900/80 border-zinc-800 hover:border-blue-500/60'
                                  : 'bg-zinc-50 border-zinc-200 hover:border-blue-400'
                              }`}
                              title="Click to preview attached image"
                            >
                              <img
                                src={item.attachmentUrl}
                                alt={item.attachmentName || 'Attachment'}
                                className="w-9 h-9 rounded-lg object-cover shrink-0"
                              />
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-500">
                                <Eye className="w-3.5 h-3.5" />
                                <span className="truncate max-w-[120px]">
                                  {item.attachmentName || 'View Image'}
                                </span>
                              </span>
                            </button>
                          )}
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-3 whitespace-nowrap text-zinc-400">
                      <span
                        className={
                          item.downloadType === 'recommendation'
                            ? 'px-2.5 py-1 rounded-full text-[11px] font-bold bg-indigo-500/15 text-indigo-400'
                            : undefined
                        }
                      >
                        {DOWNLOAD_LABELS[item.downloadType] || 'With Background'}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 whitespace-nowrap text-zinc-400">
                      {formatDate(item.createdAt)}
                    </td>

                    <td className="py-3.5 px-3 whitespace-nowrap">
                      {(() => {
                        const currentStatus = normalizeFeedbackStatus(item.status);
                        const nextStatus = currentStatus === 'unread' ? 'read' : 'unread';
                        return (
                          <button
                            type="button"
                            onClick={() => {
                              updateFeedbackStatus(item._id, { status: nextStatus });
                              toast.success(`Marked as ${nextStatus}`);
                            }}
                            className={`px-3 py-1 rounded-full text-[11px] font-bold capitalize cursor-pointer transition-colors ${
                              currentStatus === 'unread'
                                ? 'bg-amber-500/15 text-amber-500 hover:bg-amber-500/25'
                                : 'bg-emerald-500/15 text-emerald-500 hover:bg-emerald-500/25'
                            }`}
                            title={`Click to mark as ${nextStatus}`}
                          >
                            {currentStatus}
                          </button>
                        );
                      })()}
                    </td>

                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          const next = !Boolean(item.isFeatured);
                          toggleFeaturedFeedback(item._id, next);
                          toast.success(
                            next ? 'Added to Home Page Featured Feedback!' : 'Removed from Home Page'
                          );
                        }}
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer transition-all ${
                          item.isFeatured
                            ? 'bg-gradient-to-r from-sky-400 to-blue-600 text-white shadow-xs shadow-blue-500/25'
                            : darkMode
                            ? 'bg-zinc-900 text-zinc-400 hover:text-sky-400 border border-zinc-800'
                            : 'bg-zinc-100 text-zinc-600 hover:text-blue-600 border border-zinc-200'
                        }`}
                        title={item.isFeatured ? 'Click to unfeature from Home' : 'Click to feature on Home'}
                      >
                        <Star className={`w-3 h-3 ${item.isFeatured ? 'fill-current' : ''}`} />
                        <span>{item.isFeatured ? 'Featured' : 'Feature'}</span>
                      </button>
                    </td>

                    <td className="py-3.5 pl-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          deleteFeedback(item._id);
                          toast.success('Feedback deleted');
                        }}
                        title="Delete feedback"
                        className="p-1.5 rounded-lg bg-rose-500/12 hover:bg-rose-500/20 text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        </div>
      )}

      {/* Attachment Image Preview Modal */}
      {previewAttachment && (
        <div
          onClick={() => setPreviewAttachment(null)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-lg rounded-3xl border p-5 space-y-4 shadow-2xl ${
              darkMode
                ? 'bg-[#121318] border-zinc-800 text-zinc-100'
                : 'bg-white border-zinc-200 text-zinc-900'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold truncate">{previewAttachment.name}</h3>
              <button
                type="button"
                onClick={() => setPreviewAttachment(null)}
                className={`p-1.5 rounded-full cursor-pointer ${
                  darkMode ? 'hover:bg-zinc-800 text-zinc-400' : 'hover:bg-zinc-100 text-zinc-600'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="rounded-2xl overflow-hidden bg-zinc-950/30 border border-zinc-800/30 flex items-center justify-center max-h-[65vh] p-2">
              <img
                src={previewAttachment.url}
                alt={previewAttachment.name}
                className="max-h-[60vh] w-auto object-contain rounded-xl"
              />
            </div>
            <div className="flex justify-end">
              <a
                href={previewAttachment.url}
                download={previewAttachment.name}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-gradient-to-r from-sky-400 to-blue-600 text-white shadow-md shadow-blue-500/20"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
