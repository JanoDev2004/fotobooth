import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Camera, CopyPlus, Replace, Sparkles } from 'lucide-react';
import { TEMPLATES } from '../../utils/templateDefinitions';
import { useFrameStore } from '../../stores/useFrameStore';
import { buildCombinedTemplates } from '../../utils/photostripRenderer';

const MODAL_CATEGORIES = ['All', 'Custom Frames', 'Classic Strips', 'Events', 'Minimalist', '2x2 Grids'];

/**
 * Modal allowing users to choose another photostrip template to swap onto the selected strip,
 * duplicate with existing photos as a second movable strip, or shoot new photos with that frame.
 */
export default function StripTemplateModal({
  isOpen,
  onClose,
  darkMode,
  canSwapSelected,
  canReusePhotos,
  onSwapSelectedTemplate,
  onAddNewStripWithPhotos,
  onAddNewStripWithCamera
}) {
  const { publishedFrames, fetchPublishedFrames } = useFrameStore();
  const [activeCategory, setActiveCategory] = useState('All');
  const [actionMode, setActionMode] = useState(canSwapSelected ? 'add-reuse' : 'add-camera');
  const [pickedTemplate, setPickedTemplate] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    fetchPublishedFrames();
    setPickedTemplate(null);
    setActionMode(canReusePhotos ? 'add-reuse' : 'add-camera');
  }, [isOpen, fetchPublishedFrames, canReusePhotos]);

  const allTemplates = useMemo(
    () => buildCombinedTemplates(publishedFrames, TEMPLATES),
    [publishedFrames]
  );

  const filteredTemplates = useMemo(() => {
    return allTemplates.filter((tpl) => {
      if (activeCategory === 'All') return true;
      if (activeCategory === 'Custom Frames') {
        return tpl.category === 'Custom Frames' || tpl.isCustomFrame;
      }
      if (activeCategory === 'Classic Strips') {
        return tpl.category === 'Classic Strips' || (!tpl.isGrid && tpl.shots === 4);
      }
      return tpl.category === activeCategory;
    });
  }, [allTemplates, activeCategory]);

  const handleConfirm = (tpl) => {
    if (!tpl) return;
    if (actionMode === 'swap' && canSwapSelected) {
      onSwapSelectedTemplate(tpl);
    } else if (actionMode === 'add-reuse' && canReusePhotos) {
      onAddNewStripWithPhotos(tpl);
    } else {
      onAddNewStripWithCamera(tpl);
    }
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-3xl max-h-[85vh] rounded-3xl border shadow-2xl flex flex-col overflow-hidden ${
              darkMode ? 'bg-[#12131a] border-zinc-800 text-zinc-100' : 'bg-white border-zinc-200 text-zinc-900'
            }`}
          >
            {/* Header */}
            <div
              className={`px-5 py-4 border-b flex items-center justify-between gap-3 shrink-0 ${
                darkMode ? 'border-zinc-800' : 'border-zinc-200'
              }`}
            >
              <div>
                <h2 className="text-sm sm:text-base font-black uppercase tracking-wider text-blue-500 flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  <span>Choose Photostrip Frame</span>
                </h2>
                <p className={`text-[11px] ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                  Add another frame to your stage or swap the selected strip layout
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className={`p-2 rounded-full transition-colors cursor-pointer ${
                  darkMode ? 'hover:bg-zinc-800 text-zinc-400' : 'hover:bg-zinc-100 text-zinc-600'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Action Mode Switch + Categories */}
            <div
              className={`px-5 py-3 border-b space-y-2.5 shrink-0 ${
                darkMode ? 'border-zinc-800/80 bg-zinc-950/40' : 'border-zinc-100 bg-zinc-50/70'
              }`}
            >
              <div className="flex flex-wrap items-center gap-2">
                {canReusePhotos && (
                  <button
                    type="button"
                    onClick={() => setActionMode('add-reuse')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 cursor-pointer transition-all ${
                      actionMode === 'add-reuse'
                        ? 'bg-gradient-to-r from-sky-400 to-blue-600 text-white border-blue-500 shadow-sm'
                        : darkMode
                        ? 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                        : 'bg-white border-zinc-200 text-zinc-700 hover:border-zinc-300'
                    }`}
                  >
                    <CopyPlus className="w-3.5 h-3.5" />
                    <span>Add New Strip (Reuse Photos)</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setActionMode('add-camera')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 cursor-pointer transition-all ${
                    actionMode === 'add-camera'
                      ? 'bg-gradient-to-r from-sky-400 to-blue-600 text-white border-blue-500 shadow-sm'
                      : darkMode
                      ? 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                      : 'bg-white border-zinc-200 text-zinc-700 hover:border-zinc-300'
                  }`}
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Add New Strip (Take Photos)</span>
                </button>

                {canSwapSelected && (
                  <button
                    type="button"
                    onClick={() => setActionMode('swap')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 cursor-pointer transition-all ${
                      actionMode === 'swap'
                        ? 'bg-gradient-to-r from-sky-400 to-blue-600 text-white border-blue-500 shadow-sm'
                        : darkMode
                        ? 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                        : 'bg-white border-zinc-200 text-zinc-700 hover:border-zinc-300'
                    }`}
                  >
                    <Replace className="w-3.5 h-3.5" />
                    <span>Swap Selected Strip</span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {MODAL_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap border cursor-pointer transition-colors ${
                      activeCategory === cat
                        ? 'border-blue-500 bg-blue-500/15 text-blue-500'
                        : darkMode
                        ? 'border-zinc-800 text-zinc-400 hover:text-zinc-200'
                        : 'border-zinc-200 text-zinc-600 hover:text-zinc-900 bg-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Template Cards Grid */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {filteredTemplates.map((tpl) => {
                const isSelected = pickedTemplate?.id === tpl.id;
                const slotCount = tpl.shots || 4;
                const previewBg = tpl.customBgImage
                  ? `url(${tpl.customBgImage}) center/cover`
                  : tpl.isStriped
                  ? 'repeating-linear-gradient(90deg, #fce7f3, #fce7f3 6px, #ffffff 6px, #ffffff 12px)'
                  : tpl.frameBg || '#ffffff';

                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setPickedTemplate(tpl)}
                    onDoubleClick={() => handleConfirm(tpl)}
                    className={`text-left rounded-2xl border p-2.5 flex flex-col gap-2 transition-all cursor-pointer ${
                      isSelected
                        ? 'border-blue-500 ring-2 ring-blue-500/30 bg-blue-500/10'
                        : darkMode
                        ? 'border-zinc-800 bg-zinc-900/70 hover:border-zinc-700'
                        : 'border-zinc-200 bg-white hover:border-zinc-300 shadow-xs'
                    }`}
                  >
                    {/* Visual Mini Thumbnail */}
                    <div
                      className="w-full h-28 rounded-xl border border-black/15 relative overflow-hidden flex items-center justify-center p-2"
                      style={{ background: previewBg }}
                    >
                      {tpl.customOverlayImage && (
                        <img
                          src={tpl.customOverlayImage}
                          alt=""
                          className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                        />
                      )}
                      {!tpl.customBgImage && !tpl.customOverlayImage && (
                        <div
                          className={`w-12 h-full rounded-md grid gap-1 p-1 border border-black/10 ${
                            tpl.isGrid
                              ? 'grid-cols-2 grid-rows-2'
                              : tpl.isTwinStrip
                              ? 'grid-cols-2 grid-rows-4'
                              : 'grid-cols-1'
                          }`}
                        >
                          {Array.from({ length: tpl.isTwinStrip ? 8 : Math.min(slotCount, 4) }).map((_, idx) => (
                            <div key={idx} className="rounded-[2px] bg-black/20" />
                          ))}
                        </div>
                      )}
                      {tpl.badge && (
                        <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-full text-[8px] font-black uppercase bg-black/70 text-white">
                          {tpl.badge}
                        </span>
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-extrabold truncate">{tpl.name}</p>
                      <p className={`text-[10px] ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                        {tpl.isTwinStrip ? 'Twin Strip' : tpl.isGrid ? '2×2 Grid' : `${slotCount}-Shot Strip`}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Footer Confirm */}
            <div
              className={`px-5 py-3.5 border-t flex items-center justify-end gap-2.5 shrink-0 ${
                darkMode ? 'border-zinc-800 bg-zinc-950/60' : 'border-zinc-200 bg-zinc-50'
              }`}
            >
              <button
                type="button"
                onClick={onClose}
                className={`px-4 py-2 rounded-full text-xs font-bold border cursor-pointer transition-colors ${
                  darkMode
                    ? 'border-zinc-700 text-zinc-300 hover:bg-zinc-800'
                    : 'border-zinc-300 text-zinc-700 hover:bg-zinc-100'
                }`}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!pickedTemplate}
                onClick={() => handleConfirm(pickedTemplate)}
                className="px-5 py-2 rounded-full text-xs font-black bg-gradient-to-r from-sky-400 to-blue-600 hover:from-sky-500 hover:to-blue-700 text-white shadow-md shadow-blue-500/25 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-all"
              >
                {actionMode === 'swap'
                  ? 'Apply to Selected Strip'
                  : actionMode === 'add-reuse'
                  ? 'Add Strip with Current Photos'
                  : 'Shoot Photos with This Strip'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
