import React, { useEffect, useRef, useState } from 'react';
import {
  Palette,
  Trash2,
  SlidersHorizontal,
  Sparkles,
  Upload,
  Move,
  Image as ImageIcon,
  ArrowUpToLine,
  Camera,
  LayoutGrid,
  FileImage,
  Layers,
  Folder
} from 'lucide-react';
import { STICKER_PACKS } from '../../utils/stickerPacks';
import { STAGE_BACKGROUND_FOLDERS } from '../../utils/stageBackgroundLibrary';

const QUICK_POSITIONS = [
  { label: 'Center', x: 0, y: 0 },
  { label: 'Left', x: -75, y: 0 },
  { label: 'Right', x: 75, y: 0 },
  { label: 'Top', x: 0, y: -90 },
  { label: 'Bottom', x: 0, y: 90 }
];

const PANEL_TABS = [
  { id: 'strips', label: 'Strips', icon: Layers, description: 'Add, switch, or remove photostrips' },
  { id: 'style', label: 'Style', icon: Palette, description: 'Photo filters & frame colors' },
  { id: 'stage', label: 'Stage', icon: ImageIcon, description: '9:16 backdrop & strip position' },
  { id: 'stickers', label: 'Stickers', icon: Sparkles, description: 'Add & adjust stamps on stage' }
];

/**
 * Renders the studio-clean customization panel for PhotoStripEditor,
 * separated into purpose-built tabs for easy navigation and clarity.
 */
export default function PhotoStripRightPanel({
  darkMode,
  stageStrips,
  selectedStrip,
  onSelectStrip,
  onBringStripForward,
  onDeleteStrip,
  onTakeAnotherStrip,
  onOpenTemplateModal,
  stripUploadInputRef,
  onUploadSavedStrip,
  photoFilters,
  onPhotoFilterChange,
  stageBgPresets,
  stageBg,
  onStageBgChange,
  stageBgInputRef,
  onSelectStagePreset,
  onStageCustomColor,
  onStageBgUpload,
  onClearStageBgImage,
  onUpdateSelectedStripPos,
  colorOptions,
  onCustomFrameColor,
  onColorChange,
  onAddSticker,
  selectedSticker,
  onUpdateSticker,
  onBringStickerForward,
  onDeleteSelected
}) {
  const [activeTab, setActiveTab] = useState('strips');
  const [activeStickerFolder, setActiveStickerFolder] = useState(STICKER_PACKS[0]?.id || 'cats');
  const [openStageBgFolder, setOpenStageBgFolder] = useState(null);
  const prevStickerIdRef = useRef(selectedSticker?.id || null);

  // Auto-focus the Stickers tab when a user selects a sticker on the stage
  useEffect(() => {
    const currentId = selectedSticker?.id || null;
    if (currentId && currentId !== prevStickerIdRef.current) {
      setActiveTab('stickers');
    }
    prevStickerIdRef.current = currentId;
  }, [selectedSticker?.id]);

  const cardSurfaceClass = darkMode
    ? 'bg-zinc-900/55 border border-zinc-800/80 text-zinc-100'
    : 'bg-zinc-50/90 border border-zinc-200/80 text-zinc-900';
  const tileSurfaceClass = darkMode
    ? 'bg-zinc-900/90 hover:bg-zinc-800 text-zinc-200'
    : 'bg-white hover:bg-zinc-100 text-zinc-800 border border-zinc-200/70';
  const chipInactiveClass = darkMode
    ? 'bg-zinc-800/80 hover:bg-zinc-800 text-zinc-300'
    : 'bg-white hover:bg-zinc-100 text-zinc-700 border border-zinc-200/70';
  const mutedTextClass = darkMode ? 'text-zinc-400' : 'text-zinc-500';

  const stripPos = selectedStrip
    ? { x: selectedStrip.x, y: selectedStrip.y, scale: selectedStrip.scale, rotation: selectedStrip.rotation }
    : { x: 0, y: 0, scale: 1, rotation: 0 };

  const activePhotoFilter = selectedStrip?.activePhotoFilter || 'none';
  const activeColor = selectedStrip?.activeColor || { id: '', bg: '#ffffff', text: '#0f172a' };

  const positionSliders = [
    {
      label: 'Horizontal (X)',
      displayValue: `${stripPos.x}px`,
      min: -160,
      max: 160,
      value: stripPos.x,
      onChange: (val) => onUpdateSelectedStripPos({ x: val })
    },
    {
      label: 'Vertical (Y)',
      displayValue: `${stripPos.y}px`,
      min: -260,
      max: 260,
      value: stripPos.y,
      onChange: (val) => onUpdateSelectedStripPos({ y: val })
    },
    {
      label: 'Strip Size',
      displayValue: `${Math.round(stripPos.scale * 100)}%`,
      min: 35,
      max: 150,
      value: Math.round(stripPos.scale * 100),
      onChange: (val) => onUpdateSelectedStripPos({ scale: val / 100 })
    },
    {
      label: 'Tilt Angle',
      displayValue: `${stripPos.rotation}°`,
      min: -180,
      max: 180,
      value: stripPos.rotation,
      onChange: (val) => onUpdateSelectedStripPos({ rotation: val })
    }
  ];

  const currentTabMeta = PANEL_TABS.find((t) => t.id === activeTab) || PANEL_TABS[0];

  return (
    <div className="space-y-4">
      {/* Purpose-Based Tab Navigation */}
      <div className="space-y-2">
        <div
          role="tablist"
          aria-label="Editor customization sections"
          className={`grid grid-cols-4 gap-1 p-1 rounded-2xl border ${
            darkMode ? 'bg-zinc-900/90 border-zinc-800/80' : 'bg-zinc-100/90 border-zinc-200/80'
          }`}
        >
          {PANEL_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            const showDot = tab.id === 'stickers' && Boolean(selectedSticker);

            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 py-2 px-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-sky-400 to-blue-600 text-white shadow-sm shadow-blue-500/25'
                    : darkMode
                    ? 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/60'
                    : 'text-zinc-600 hover:text-zinc-900 hover:bg-white/70'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{tab.label}</span>
                {tab.id === 'strips' && stageStrips.length > 0 && (
                  <span
                    className={`hidden sm:inline-flex items-center justify-center min-w-[16px] h-4 px-1 rounded-full text-[9px] font-black ${
                      isActive
                        ? 'bg-white/25 text-white'
                        : darkMode
                        ? 'bg-zinc-800 text-zinc-300'
                        : 'bg-zinc-200 text-zinc-700'
                    }`}
                  >
                    {stageStrips.length}
                  </span>
                )}
                {showDot && (
                  <span
                    className={`absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full ${
                      isActive ? 'bg-white' : 'bg-blue-500'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>

        <p className={`text-[11px] px-1 ${mutedTextClass}`}>{currentTabMeta.description}</p>
      </div>

      {/* TAB 1: PHOTOSTRIPS MANAGEMENT */}
      {activeTab === 'strips' && (
        <div className="space-y-3">
          <section className={`rounded-2xl p-3.5 space-y-3 ${cardSurfaceClass}`}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[11px] font-black uppercase tracking-wider text-blue-500">
                <Layers className="w-3.5 h-3.5" />
                <span>Add Photostrip</span>
              </div>
              <span className={`text-[11px] ${mutedTextClass}`}>Take, choose, or upload</span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={onTakeAnotherStrip}
                className="flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-2xl text-[11px] font-bold bg-gradient-to-r from-sky-400 to-blue-600 hover:from-sky-500 hover:to-blue-700 text-white shadow-sm shadow-blue-500/25 cursor-pointer transition-all active:scale-95"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Take Strip</span>
              </button>

              <button
                type="button"
                onClick={onOpenTemplateModal}
                className={`flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-2xl text-[11px] font-bold cursor-pointer transition-all active:scale-95 ${tileSurfaceClass}`}
              >
                <LayoutGrid className="w-3.5 h-3.5 text-blue-500" />
                <span>Choose Strip</span>
              </button>

              <label
                className={`text-center flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-2xl text-[11px] font-bold cursor-pointer transition-all active:scale-95 ${tileSurfaceClass}`}
              >
                <FileImage className="w-3.5 h-3.5 text-sky-500" />
                <span>Upload Strip</span>
                <input
                  ref={stripUploadInputRef}
                  type="file"
                  accept="image/*"
                  onChange={onUploadSavedStrip}
                  className="hidden"
                />
              </label>
            </div>
          </section>

          <section className={`rounded-2xl p-3.5 space-y-2.5 ${cardSurfaceClass}`}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-black uppercase tracking-wider text-blue-500">
                On Stage ({stageStrips.length})
              </span>
              <span className={`text-[11px] ${mutedTextClass}`}>Click to select</span>
            </div>

            {stageStrips.length > 0 ? (
              <div className="space-y-1.5 max-h-56 overflow-y-auto no-scrollbar">
                {stageStrips.map((strip, idx) => {
                  const isSelected = selectedStrip?.id === strip.id;
                  const thumbSrc = strip.kind === 'uploaded' ? strip.src : strip.previewUrl;
                  return (
                    <div
                      key={strip.id}
                      onClick={() => onSelectStrip(strip.id)}
                      className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-blue-500/12 ring-1 ring-blue-500/60'
                          : darkMode
                          ? 'bg-zinc-900/70 hover:bg-zinc-800/80'
                          : 'bg-white hover:bg-zinc-100 border border-zinc-200/70'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {thumbSrc ? (
                          <img
                            src={thumbSrc}
                            alt=""
                            className="w-7 h-9 rounded-md object-cover shrink-0 shadow-xs"
                          />
                        ) : (
                          <div className="w-7 h-9 rounded-md bg-zinc-400/20 shrink-0" />
                        )}
                        <div className="min-w-0">
                          <p className="text-[11px] font-bold truncate">
                            {strip.name || `Photostrip ${idx + 1}`}
                          </p>
                          <p className={`text-[9px] uppercase font-bold ${mutedTextClass}`}>
                            {strip.kind === 'uploaded' ? 'Uploaded File' : 'Booth Strip'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {stageStrips.length > 1 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onBringStripForward(strip.id);
                            }}
                            title="Bring to front"
                            className={`p-1.5 rounded-lg cursor-pointer transition-colors ${chipInactiveClass}`}
                          >
                            <ArrowUpToLine className="w-3 h-3" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteStrip(strip.id);
                          }}
                          title="Remove strip from stage"
                          className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/15 cursor-pointer transition-colors"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className={`text-xs py-4 text-center ${mutedTextClass}`}>
                No photostrips on stage yet. Take, choose, or upload one above.
              </p>
            )}
          </section>
        </div>
      )}

      {/* TAB 2: STYLE (PHOTO FILTERS & FRAME COLOR) */}
      {activeTab === 'style' && (
        <div className="space-y-3">
          {selectedStrip ? (
            <>
              <section className={`rounded-2xl p-3.5 space-y-3 ${cardSurfaceClass}`}>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[11px] font-black uppercase tracking-wider text-blue-500">
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>Photo Filters</span>
                  </div>
                  <span className={`text-[11px] truncate max-w-[140px] ${mutedTextClass}`}>{selectedStrip.name}</span>
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                  {photoFilters.map((f) => {
                    const isSelected = activePhotoFilter === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => onPhotoFilterChange(f.id)}
                        className={`flex flex-col items-center gap-1 p-1.5 rounded-2xl text-[11px] font-bold transition-all cursor-pointer ${
                          isSelected
                            ? 'ring-2 ring-blue-500 bg-blue-500/12 text-blue-500'
                            : chipInactiveClass
                        }`}
                      >
                        <span className={`w-6 h-6 rounded-full bg-gradient-to-tr ${f.swatch} shadow-xs`} />
                        <span className="truncate w-full text-center">{f.label}</span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {selectedStrip.kind === 'captured' ? (
                <section className={`rounded-2xl p-3.5 space-y-3 ${cardSurfaceClass}`}>
                  <div className="flex items-center gap-2 text-[11px] font-black uppercase tracking-wider text-blue-500">
                    <Palette className="w-3.5 h-3.5" />
                    <span>Frame Background Color</span>
                  </div>
                  <label className={`flex items-center justify-between gap-2 px-3 py-2 rounded-2xl cursor-pointer transition-colors ${tileSurfaceClass}`}>
                    <div className="flex flex-col">
                      <span className="text-[11px] font-bold">Custom Frame Color</span>
                      <span className="text-[10px] font-mono uppercase text-zinc-400">{activeColor.bg}</span>
                    </div>
                    <input
                      type="color"
                      aria-label="Pick frame background color"
                      value={/^#[0-9a-f]{6}$/i.test(activeColor.bg) ? activeColor.bg : '#ffffff'}
                      onChange={(e) => onCustomFrameColor(e.target.value)}
                      className="w-7 h-7 rounded-lg border-0 bg-transparent cursor-pointer p-0"
                    />
                  </label>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {colorOptions.map((color) => (
                      <button
                        key={color.id}
                        type="button"
                        onClick={() => onColorChange(color)}
                        className={`py-1.5 px-2.5 rounded-xl text-[11px] font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                          activeColor.id === color.id
                            ? 'ring-2 ring-blue-500 bg-blue-500/12 text-blue-500'
                            : chipInactiveClass
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full ring-1 ring-black/15 flex-shrink-0"
                          style={
                            color.id === 'photobooth-io-grid'
                              ? { background: 'repeating-linear-gradient(90deg, #fce7f3, #fce7f3 2px, #ffffff 2px, #ffffff 4px)' }
                              : { backgroundColor: color.bg }
                          }
                        />
                        <span>{color.label}</span>
                      </button>
                    ))}
                  </div>
                </section>
              ) : (
                <div className={`rounded-2xl p-3.5 text-xs ${cardSurfaceClass} ${mutedTextClass}`}>
                  Frame background color is available for captured booth strips.
                </div>
              )}
            </>
          ) : (
            <div className={`rounded-2xl p-6 text-center text-xs ${cardSurfaceClass} ${mutedTextClass}`}>
              Select a photostrip in the <span className="font-bold text-blue-500">Strips</span> tab or on the stage to customize its filters and frame color.
            </div>
          )}
        </div>
      )}

      {/* TAB 3: STAGE BACKGROUND & STRIP POSITION */}
      {activeTab === 'stage' && (
        <div className="space-y-3">
          <section className={`rounded-2xl p-3.5 space-y-3 ${cardSurfaceClass}`}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[11px] font-black uppercase tracking-wider text-blue-500">
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Stage Background (9:16)</span>
              </div>
              <div className="flex items-center gap-1.5">
                {stageBg.type === 'image' && (
                  <button
                    type="button"
                    onClick={onClearStageBgImage}
                    className="px-2.5 py-1 rounded-xl text-[10px] font-bold bg-rose-500/12 hover:bg-rose-500/20 text-rose-500 cursor-pointer transition-colors"
                  >
                    Remove
                  </button>
                )}
                <label className="shrink-0 whitespace-nowrap px-3 py-1 rounded-xl text-[11px] font-bold bg-gradient-to-r from-sky-400 to-blue-600 hover:from-sky-500 hover:to-blue-700 text-white shadow-xs shadow-blue-500/25 flex items-center gap-1.5 cursor-pointer transition-all">
                  <Upload className="w-3 h-3 shrink-0" />
                  <span>Upload</span>
                  <input
                    ref={stageBgInputRef}
                    type="file"
                    accept="image/*"
                    onChange={onStageBgUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <label className={`flex items-center justify-between gap-2 px-3 py-2 rounded-2xl cursor-pointer transition-colors ${tileSurfaceClass}`}>
                <div className="flex flex-col">
                  <span className="text-[11px] font-bold">Custom Color</span>
                  <span className="text-[10px] font-mono uppercase text-zinc-400">
                    {stageBg.type === 'gradient' ? 'GRADIENT' : stageBg.color}
                  </span>
                </div>
                <input
                  type="color"
                  aria-label="Pick stage background color"
                  value={/^#[0-9a-f]{6}$/i.test(stageBg.color) ? stageBg.color : '#ffffff'}
                  onChange={(e) => onStageCustomColor(e.target.value)}
                  className="w-7 h-7 rounded-lg border-0 bg-transparent cursor-pointer p-0"
                />
              </label>

              {stageBg.type === 'image' ? (
                <div className={`flex items-center justify-between gap-2 px-3 py-2 rounded-2xl ${tileSurfaceClass}`}>
                  <span className="text-[11px] font-bold truncate">Fit Mode</span>
                  <div className="flex items-center gap-1">
                    {['cover', 'contain'].map((fitMode) => (
                      <button
                        key={fitMode}
                        type="button"
                        onClick={() => onStageBgChange((prev) => ({ ...prev, fit: fitMode }))}
                        className={`px-2 py-1 rounded-lg text-[10px] font-bold capitalize cursor-pointer transition-colors ${
                          stageBg.fit === fitMode
                            ? 'bg-blue-500 text-white'
                            : darkMode
                            ? 'bg-zinc-800 text-zinc-300'
                            : 'bg-zinc-100 text-zinc-700'
                        }`}
                      >
                        {fitMode}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className={`flex items-center px-3 py-2 rounded-2xl ${darkMode ? 'bg-zinc-900/50 text-zinc-400' : 'bg-white text-zinc-500 border border-zinc-200/70'}`}>
                  <span className="text-[11px] font-medium">Upload PNG/JPG or pick swatch</span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {stageBgPresets.map((preset) => {
                const isSelected = stageBg.id === preset.id;
                const swatchBg =
                  preset.type === 'gradient'
                    ? `linear-gradient(135deg, ${preset.colors[0]}, ${preset.colors[1]})`
                    : preset.id === 'default-clean'
                    ? darkMode
                      ? preset.darkColor
                      : preset.color
                    : preset.color;

                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onSelectStagePreset(preset)}
                    className={`py-1.5 px-2.5 rounded-xl text-[11px] font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                      isSelected
                        ? 'ring-2 ring-blue-500 bg-blue-500/12 text-blue-500'
                        : chipInactiveClass
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full flex-shrink-0 ring-1 ring-black/15"
                      style={{ background: swatchBg }}
                    />
                    <span>{preset.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Optional Stage Background Library Folder */}
            <div className={`pt-2 border-t space-y-2.5 ${darkMode ? 'border-zinc-800/80' : 'border-zinc-200/80'}`}>
              <div className="flex items-center justify-between gap-2">
                <span className={`text-[11px] font-bold ${mutedTextClass}`}>Background Library</span>
                <span className={`text-[10px] ${mutedTextClass}`}>Optional</span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {STAGE_BACKGROUND_FOLDERS.map((folder) => {
                  const isOpen = openStageBgFolder === folder.id;
                  return (
                    <button
                      key={folder.id}
                      type="button"
                      onClick={() => setOpenStageBgFolder(isOpen ? null : folder.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                        isOpen
                          ? 'bg-gradient-to-r from-sky-400 to-blue-600 text-white shadow-xs shadow-blue-500/25'
                          : chipInactiveClass
                      }`}
                    >
                      <Folder className="w-3.5 h-3.5 shrink-0" />
                      <span>{folder.folderName}</span>
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded-full font-black ${
                          isOpen
                            ? 'bg-white/25 text-white'
                            : darkMode
                            ? 'bg-zinc-900 text-zinc-400'
                            : 'bg-zinc-200/80 text-zinc-600'
                        }`}
                      >
                        {folder.items.length}
                      </span>
                    </button>
                  );
                })}
              </div>

              {openStageBgFolder && (
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 p-1">
                  {(STAGE_BACKGROUND_FOLDERS.find((f) => f.id === openStageBgFolder)?.items || []).map((bgItem) => {
                    const isSelectedBg = stageBg.type === 'image' && stageBg.id === bgItem.id;
                    return (
                      <button
                        key={bgItem.id}
                        type="button"
                        onClick={() =>
                          onStageBgChange((prev) => ({
                            ...prev,
                            id: bgItem.id,
                            type: 'image',
                            imageUrl: bgItem.src,
                            imageName: bgItem.name,
                            fit: prev.fit || 'cover'
                          }))
                        }
                        title={bgItem.name}
                        className={`relative aspect-[9/16] rounded-xl overflow-hidden cursor-pointer transition-all hover:scale-105 active:scale-95 ${
                          isSelectedBg
                            ? 'ring-2 ring-blue-500 shadow-md shadow-blue-500/25'
                            : darkMode
                            ? 'ring-1 ring-zinc-800 hover:ring-blue-500/70'
                            : 'ring-1 ring-zinc-200 hover:ring-blue-500/70'
                        }`}
                      >
                        <img
                          src={bgItem.src}
                          alt={bgItem.name}
                          className="w-full h-full object-cover pointer-events-none select-none"
                          loading="lazy"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          {selectedStrip ? (
            <section className={`rounded-2xl p-3.5 space-y-3 ${cardSurfaceClass}`}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[11px] font-black uppercase tracking-wider text-blue-500">
                  <Move className="w-3.5 h-3.5" />
                  <span>Strip Position</span>
                </div>
                <button
                  type="button"
                  onClick={() => onUpdateSelectedStripPos({ x: 0, y: 0, scale: 1, rotation: 0 })}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer transition-colors ${chipInactiveClass}`}
                >
                  Reset
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {QUICK_POSITIONS.map((pos) => {
                  const isActive = stripPos.x === pos.x && stripPos.y === pos.y;
                  return (
                    <button
                      key={pos.label}
                      type="button"
                      onClick={() => onUpdateSelectedStripPos({ x: pos.x, y: pos.y })}
                      className={`px-3 py-1 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                        isActive
                          ? 'bg-blue-500/15 text-blue-500 ring-1 ring-blue-500'
                          : chipInactiveClass
                      }`}
                    >
                      {pos.label}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-3 text-[11px]">
                {positionSliders.map((slider) => (
                  <div key={slider.label} className="space-y-1">
                    <div className="flex justify-between font-semibold">
                      <span className={mutedTextClass}>{slider.label}</span>
                      <span className="font-mono text-blue-500">{slider.displayValue}</span>
                    </div>
                    <input
                      type="range"
                      min={slider.min}
                      max={slider.max}
                      value={slider.value}
                      onChange={(e) => slider.onChange(Number(e.target.value))}
                      className="w-full accent-blue-500 cursor-pointer"
                    />
                  </div>
                ))}
              </div>
            </section>
          ) : (
            <div className={`rounded-2xl p-4 text-center text-xs ${cardSurfaceClass} ${mutedTextClass}`}>
              Select a photostrip to adjust its position, size, and tilt angle.
            </div>
          )}
        </div>
      )}

      {/* TAB 4: STICKERS & STAMPS */}
      {activeTab === 'stickers' && (
        <div className="space-y-3">
          <section className={`rounded-2xl p-3.5 space-y-3 ${cardSurfaceClass}`}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[11px] font-black uppercase tracking-wider text-blue-500">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Sticker Folders</span>
              </div>
              <span className={`text-[11px] ${mutedTextClass}`}>Tap folder, then sticker</span>
            </div>

            {/* Folder Buttons with Real Folder Names */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar flex-nowrap pb-0.5">
              {STICKER_PACKS.map((pack) => {
                const isSelectedFolder = activeStickerFolder === pack.id;
                return (
                  <button
                    key={pack.id}
                    type="button"
                    onClick={() => setActiveStickerFolder(pack.id)}
                    className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                      isSelectedFolder
                        ? 'bg-gradient-to-r from-sky-400 to-blue-600 text-white shadow-xs shadow-blue-500/25'
                        : chipInactiveClass
                    }`}
                  >
                    <Folder className="w-3.5 h-3.5 shrink-0" />
                    <span>{pack.folderName || pack.name}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-full font-black ${
                        isSelectedFolder
                          ? 'bg-white/25 text-white'
                          : darkMode
                          ? 'bg-zinc-900 text-zinc-400'
                          : 'bg-zinc-200/80 text-zinc-600'
                      }`}
                    >
                      {pack.stickers.length}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Stickers Grid for Selected Folder */}
            <div className="grid grid-cols-6 sm:grid-cols-8 gap-2 p-1">
              {(STICKER_PACKS.find((p) => p.id === activeStickerFolder)?.stickers || []).map((stk) => (
                <button
                  key={stk.id}
                  type="button"
                  onClick={() => onAddSticker(stk.src)}
                  className={`aspect-square rounded-xl p-1 flex items-center justify-center transition-all cursor-pointer hover:scale-110 active:scale-95 group ${
                    darkMode
                      ? 'bg-zinc-900/90 hover:bg-zinc-800 hover:ring-1 hover:ring-blue-500'
                      : 'bg-white hover:bg-zinc-100 border border-zinc-200/70 hover:ring-1 hover:ring-blue-500'
                  }`}
                  title={`Add ${stk.name} sticker`}
                >
                  <img
                    src={stk.src}
                    alt={stk.name}
                    className="w-full h-full object-contain pointer-events-none select-none transition-transform group-hover:scale-105"
                    loading="lazy"
                  />
                </button>
              ))}
            </div>
          </section>

          {selectedSticker ? (
            <section className={`rounded-2xl p-3.5 space-y-3 ${cardSurfaceClass}`}>
              <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-wider">
                <span className="text-blue-500">Selected Sticker</span>
                <button
                  type="button"
                  onClick={() => onBringStickerForward(selectedSticker.id)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors ${chipInactiveClass}`}
                >
                  <ArrowUpToLine className="w-3 h-3" />
                  <span>Front</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-[11px]">
                <div className="space-y-1">
                  <div className="flex justify-between font-semibold">
                    <span className={mutedTextClass}>Sticker Size</span>
                    <span className="font-mono text-blue-500">{Math.round(selectedSticker.scale * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="35"
                    max="240"
                    value={Math.round(selectedSticker.scale * 100)}
                    onChange={(e) => onUpdateSticker(selectedSticker.id, { scale: Number(e.target.value) / 100 })}
                    className="w-full accent-blue-500 cursor-pointer"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between font-semibold">
                    <span className={mutedTextClass}>Rotation</span>
                    <span className="font-mono text-blue-500">{Math.round(selectedSticker.rotation)}°</span>
                  </div>
                  <input
                    type="range"
                    min="-180"
                    max="180"
                    value={Math.round(selectedSticker.rotation)}
                    onChange={(e) => onUpdateSticker(selectedSticker.id, { rotation: Number(e.target.value) })}
                    className="w-full accent-blue-500 cursor-pointer"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={onDeleteSelected}
                className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-2xl bg-rose-500/12 hover:bg-rose-500/20 text-rose-500 text-xs font-bold transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete Selected Sticker</span>
              </button>
            </section>
          ) : (
            <div className={`rounded-2xl p-4 text-center text-xs ${cardSurfaceClass} ${mutedTextClass}`}>
              Click any sticker on the stage to resize, rotate, bring forward, or delete it.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
