import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Images, Loader2, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useHeroSlideStore } from '../../stores/useHeroSlideStore';
import { formatDate } from '../../utils/dateFormat';

/**
 * Admin view to review user-submitted photostrips and toggle whether each appears in the Homepage Hero carousel.
 */
export default function AdminHeroSlidesView({ darkMode }) {
  const {
    adminSlides,
    loading,
    fetchAdminHeroSlides,
    toggleShowOnHero,
    deleteHeroSlide,
  } = useHeroSlideStore();

  const [togglingId, setTogglingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchAdminHeroSlides().catch(() => {
      toast.error('Failed to load submitted photostrips');
    });
  }, [fetchAdminHeroSlides]);

  const handleToggleHero = async (slide) => {
    if (togglingId) return;
    setTogglingId(slide._id);
    try {
      const nextState = !slide.showOnHero;
      await toggleShowOnHero(slide._id, nextState);
      toast.success(
        nextState ? 'Added to Homepage Hero gallery!' : 'Removed from Homepage Hero gallery'
      );
    } catch (err) {
      toast.error(err.message || 'Could not update Hero visibility');
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (id) => {
    if (deletingId) return;
    setDeletingId(id);
    try {
      await deleteHeroSlide(id);
      toast.success('Photostrip deleted');
    } catch (err) {
      toast.error(err.message || 'Could not delete photostrip');
    } finally {
      setDeletingId(null);
    }
  };

  const cardClass = darkMode
    ? 'bg-[#16171d] border-zinc-800 text-zinc-100'
    : 'bg-white border-stone-200/80 text-zinc-900 shadow-xs';

  const heroActiveCount = adminSlides.filter((s) => s.showOnHero).length;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className={`p-6 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${cardClass}`}>
        <div>
          <div className="flex items-center gap-2 text-blue-500 text-xs font-black uppercase tracking-wider mb-1">
            <Images className="w-4 h-4" />
            <span>Hero Gallery Submissions</span>
          </div>
          <h2 className="text-xl font-bold">Manage Saved User Photostrips</h2>
          <p className={`text-xs mt-0.5 ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
            {heroActiveCount} featured on Homepage Hero out of {adminSlides.length} saved photostrips.
          </p>
        </div>
      </div>

      {/* Content */}
      {loading && adminSlides.length === 0 ? (
        <div className={`p-12 rounded-2xl border flex items-center justify-center gap-2 text-sm ${cardClass}`}>
          <Loader2 className="w-5 h-5 animate-spin text-blue-500" />
          <span>Loading saved photostrips...</span>
        </div>
      ) : adminSlides.length === 0 ? (
        <div className={`p-12 rounded-2xl border text-center text-sm ${cardClass}`}>
          <p className={darkMode ? 'text-zinc-400' : 'text-zinc-500'}>
            No user photostrips have been saved to the cloud yet.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {adminSlides.map((slide) => (
            <div
              key={slide._id}
              className={`rounded-2xl border overflow-hidden flex flex-col transition-all ${cardClass}`}
            >
              {/* 9:16 Preview */}
              <div className="relative aspect-[9/14] w-full bg-zinc-950 overflow-hidden">
                <img
                  src={slide.imageUrl}
                  alt={slide.title || 'Saved photostrip'}
                  className="w-full h-full object-cover"
                />
                <span
                  className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider backdrop-blur-md ${
                    slide.showOnHero
                      ? 'bg-emerald-500/90 text-white'
                      : 'bg-black/70 text-zinc-200'
                  }`}
                >
                  {slide.showOnHero ? 'On Hero' : 'Hidden'}
                </span>
              </div>

              {/* Details & Controls */}
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <h3 className="text-sm font-extrabold truncate">
                    {slide.title || 'Community Shot'}
                  </h3>
                  <p className={`text-xs mt-0.5 line-clamp-2 ${darkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
                    {slide.caption || 'Captured on Foto Booth'}
                  </p>
                  <div className={`flex items-center justify-between text-[11px] mt-2 ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
                    <span className="truncate">By {slide.authorName || 'Anonymous'}</span>
                    <span className="shrink-0">{formatDate(slide.createdAt)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-zinc-800/30">
                  <button
                    type="button"
                    disabled={togglingId === slide._id}
                    onClick={() => handleToggleHero(slide)}
                    className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60 ${
                      slide.showOnHero
                        ? darkMode
                          ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200'
                          : 'bg-stone-100 hover:bg-stone-200 text-zinc-800'
                        : 'bg-gradient-to-r from-sky-400 to-blue-600 hover:from-sky-500 hover:to-blue-700 text-white shadow-xs'
                    }`}
                  >
                    {togglingId === slide._id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : slide.showOnHero ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                    <span>{slide.showOnHero ? 'Hide from Hero' : 'Show on Hero'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={deletingId === slide._id}
                    onClick={() => handleDelete(slide._id)}
                    aria-label="Delete photostrip"
                    className={`p-2 rounded-xl transition-colors cursor-pointer disabled:opacity-50 ${
                      darkMode
                        ? 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-400'
                        : 'bg-rose-50 hover:bg-rose-100 text-rose-600'
                    }`}
                  >
                    {deletingId === slide._id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
