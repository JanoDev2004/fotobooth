import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload,
  Sparkles,
  Droplets,
  Palette,
  Image as ImageIcon,
  Grid,
  Check,
  X,
  Sliders,
  EyeOff
} from 'lucide-react';
import {
  BLUR_PRESETS,
  SOLID_COLOR_PRESETS,
  BACKGROUND_TEMPLATES
} from '../utils/backgroundPresets';

export default function BackgroundSelector({
  backgroundEffect,
  onChange,
  darkMode,
  isSegmenterReady,
  segmenterError
}) {
  const fileInputRef = useRef(null);
  const [activeCategory, setActiveCategory] = useState(
    backgroundEffect.type === 'none' ? 'templates' : backgroundEffect.type
  );
  const [customColor, setCustomColor] = useState(
    backgroundEffect.color || '#ffffff'
  );
  const [customUpload, setCustomUpload] = useState(
    backgroundEffect.isCustomUpload ? backgroundEffect.imageUrl : null
  );

  // Handle custom image file upload
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file (PNG, JPG, WebP).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target.result;
      setCustomUpload(dataUrl);
      onChange({
        type: 'image',
        imageUrl: dataUrl,
        templateId: 'custom-upload',
        isCustomUpload: true,
        customUploadName: file.name
      });
    };
    reader.readAsDataURL(file);
    // Reset file input value so re-uploading same file works
    e.target.value = '';
  };

  // Remove uploaded image and reset to none
  const handleRemoveCustomUpload = (e) => {
    e.stopPropagation();
    setCustomUpload(null);
    onChange({
      type: 'none',
      imageUrl: null,
      templateId: null,
      isCustomUpload: false
    });
  };

  return (
    <div className="w-full flex flex-col items-center gap-3">
      {/* Category Pills Bar - Horizontal swipable on mobile screens */}
      <div className="w-full max-w-full overflow-x-auto no-scrollbar py-1 px-1 flex justify-start sm:justify-center">
        <div
          className={`backdrop-blur-md rounded-full border shadow-md px-2.5 sm:px-3 py-1.5 flex items-center gap-1.5 sm:gap-2 transition-colors w-max mx-auto shrink-0 ${
            darkMode
              ? 'bg-zinc-900/90 border-zinc-800 text-zinc-200'
              : 'bg-white/95 border-zinc-200 text-zinc-800'
          }`}
        >
          {/* None / Off */}
          <button
            onClick={() => {
              setActiveCategory('none');
              onChange({ type: 'none', imageUrl: null, templateId: null });
            }}
            className={`shrink-0 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              backgroundEffect.type === 'none'
                ? 'bg-zinc-800 text-white shadow-sm ring-2 ring-zinc-500'
                : darkMode
                ? 'hover:bg-zinc-800 text-zinc-400'
                : 'hover:bg-zinc-100 text-zinc-600'
            }`}
            title="Turn off background effect"
          >
            <EyeOff className="w-3.5 h-3.5" />
            <span>Original</span>
          </button>

          {/* Blur */}
          <button
            onClick={() => {
              setActiveCategory('blur');
              onChange({
                type: 'blur',
                blurAmount: backgroundEffect.blurAmount || 16
              });
            }}
            className={`shrink-0 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              backgroundEffect.type === 'blur'
                ? 'bg-blue-500 text-white shadow-sm'
                : darkMode
                ? 'hover:bg-zinc-800 text-zinc-400'
                : 'hover:bg-zinc-100 text-zinc-600'
            }`}
          >
            <Droplets className="w-3.5 h-3.5" />
            <span>Blur</span>
          </button>

          {/* Color */}
          <button
            onClick={() => {
              setActiveCategory('color');
              onChange({
                type: 'color',
                color: customColor
              });
            }}
            className={`shrink-0 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              backgroundEffect.type === 'color'
                ? 'bg-blue-500 text-white shadow-sm'
                : darkMode
                ? 'hover:bg-zinc-800 text-zinc-400'
                : 'hover:bg-zinc-100 text-zinc-600'
            }`}
          >
            <Palette className="w-3.5 h-3.5" />
            <span>Colors</span>
          </button>

          {/* Templates */}
          <button
            onClick={() => {
              setActiveCategory('templates');
              const defaultTpl = BACKGROUND_TEMPLATES[0];
              onChange({
                type: 'image',
                imageUrl: defaultTpl.url,
                templateId: defaultTpl.id,
                isCustomUpload: false
              });
            }}
            className={`shrink-0 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              backgroundEffect.type === 'image' && !backgroundEffect.isCustomUpload
                ? 'bg-blue-500 text-white shadow-sm'
                : darkMode
                ? 'hover:bg-zinc-800 text-zinc-400'
                : 'hover:bg-zinc-100 text-zinc-600'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Templates</span>
          </button>

          {/* Transparent */}
          <button
            onClick={() => {
              setActiveCategory('transparent');
              onChange({
                type: 'transparent',
                imageUrl: null,
                templateId: 'transparent'
              });
            }}
            className={`shrink-0 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              backgroundEffect.type === 'transparent'
                ? 'bg-blue-500 text-white shadow-sm'
                : darkMode
                ? 'hover:bg-zinc-800 text-zinc-400'
                : 'hover:bg-zinc-100 text-zinc-600'
            }`}
            title="Transparent background cutout for PNG export"
          >
            <Grid className="w-3.5 h-3.5" />
            <span>Transparent</span>
          </button>

          {/* Upload Custom */}
          <button
            onClick={() => {
              setActiveCategory('upload');
              if (customUpload) {
                onChange({
                  type: 'image',
                  imageUrl: customUpload,
                  templateId: 'custom-upload',
                  isCustomUpload: true
                });
              } else {
                fileInputRef.current?.click();
              }
            }}
            className={`shrink-0 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              backgroundEffect.isCustomUpload
                ? 'bg-blue-500 text-white shadow-sm'
                : darkMode
                ? 'hover:bg-zinc-800 text-zinc-400'
                : 'hover:bg-zinc-100 text-zinc-600'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileUpload}
          />
        </div>
      </div>

      {/* Dynamic Sub-Panel for Selected Category */}
      <div
        className={`w-full max-w-2xl backdrop-blur-md rounded-2xl border shadow-lg p-3 transition-all ${
          darkMode
            ? 'bg-zinc-900/90 border-zinc-800 text-zinc-200'
            : 'bg-white/95 border-zinc-200 text-zinc-800'
        }`}
      >
        {/* 1. BLUR SUB-PANEL */}
        {backgroundEffect.type === 'blur' && (
          <div className="flex flex-wrap items-center justify-center gap-3 py-1">
            <span className="text-[11px] font-bold text-blue-500 uppercase tracking-wider flex items-center gap-1">
              <Droplets className="w-3.5 h-3.5" /> Intensity:
            </span>
            {BLUR_PRESETS.map((preset) => {
              const isSelected = backgroundEffect.blurAmount === preset.amount;
              return (
                <button
                  key={preset.id}
                  onClick={() =>
                    onChange({
                      type: 'blur',
                      blurAmount: preset.amount
                    })
                  }
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 border ${
                    isSelected
                      ? 'bg-blue-500 text-white border-blue-600 shadow-md scale-105'
                      : darkMode
                      ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border-zinc-700'
                      : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-700 border-zinc-300'
                  }`}
                >
                  <span>{preset.label}</span>
                  <span className="text-[10px] opacity-75">({preset.amount}px)</span>
                </button>
              );
            })}
          </div>
        )}

        {/* 2. SOLID COLOR SUB-PANEL */}
        {backgroundEffect.type === 'color' && (
          <div className="flex flex-wrap items-center justify-center gap-2.5 py-1">
            <span className="text-[11px] font-bold text-blue-500 uppercase tracking-wider flex items-center gap-1 mr-1">
              <Palette className="w-3.5 h-3.5" /> Color:
            </span>

            {SOLID_COLOR_PRESETS.map((preset) => {
              const isSelected = backgroundEffect.color === preset.color;
              return (
                <button
                  key={preset.id}
                  onClick={() => {
                    setCustomColor(preset.color);
                    onChange({
                      type: 'color',
                      color: preset.color
                    });
                  }}
                  title={preset.label}
                  className={`w-8 h-8 rounded-full border-2 transition-transform cursor-pointer relative shadow-sm flex items-center justify-center ${
                    isSelected
                      ? 'ring-2 ring-blue-500 scale-110 shadow-md border-white'
                      : 'hover:scale-105'
                  }`}
                  style={{
                    backgroundColor: preset.color,
                    borderColor: preset.border
                  }}
                >
                  {isSelected && (
                    <Check
                      className={`w-4 h-4 ${
                        preset.isLight ? 'text-zinc-900' : 'text-white'
                      }`}
                    />
                  )}
                </button>
              );
            })}

            {/* Custom Color Picker input */}
            <div className="relative flex items-center ml-2 pl-2 border-l border-zinc-700/50">
              <label
                title="Pick Custom Color"
                className="w-8 h-8 rounded-full border-2 border-dashed border-blue-500 flex items-center justify-center cursor-pointer hover:scale-105 transition-transform"
                style={{ backgroundColor: customColor }}
              >
                <Sliders className="w-3.5 h-3.5 text-blue-600 mix-blend-difference" />
                <input
                  type="color"
                  value={customColor}
                  onChange={(e) => {
                    const col = e.target.value;
                    setCustomColor(col);
                    onChange({
                      type: 'color',
                      color: col
                    });
                  }}
                  className="opacity-0 absolute inset-0 w-full h-full cursor-pointer pointer-events-auto"
                />
              </label>
            </div>
          </div>
        )}

        {/* 3. TEMPLATES SUB-PANEL */}
        {backgroundEffect.type === 'image' && !backgroundEffect.isCustomUpload && (
          <div className="flex items-center gap-2.5 overflow-x-auto py-1 px-1 scrollbar-thin scrollbar-thumb-zinc-700">
            {BACKGROUND_TEMPLATES.map((tpl) => {
              const isSelected = backgroundEffect.templateId === tpl.id;
              return (
                <button
                  key={tpl.id}
                  onClick={() =>
                    onChange({
                      type: 'image',
                      imageUrl: tpl.url,
                      templateId: tpl.id,
                      isCustomUpload: false
                    })
                  }
                  className={`relative shrink-0 w-20 h-14 rounded-xl overflow-hidden border-2 transition-all cursor-pointer group ${
                    isSelected
                      ? 'ring-2 ring-blue-500 border-white scale-105 shadow-lg'
                      : 'border-transparent opacity-80 hover:opacity-100 hover:scale-102'
                  }`}
                >
                  <img
                    src={tpl.thumb}
                    alt={tpl.label}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end justify-center p-1">
                    <span className="text-[9px] font-bold text-white tracking-tight truncate">
                      {tpl.label}
                    </span>
                  </div>
                  {isSelected && (
                    <div className="absolute top-1 right-1 w-4 h-4 rounded-full bg-blue-500 flex items-center justify-center shadow">
                      <Check className="w-2.5 h-2.5 text-white" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* 4. TRANSPARENT SUB-PANEL */}
        {backgroundEffect.type === 'transparent' && (
          <div className="flex items-center justify-center gap-3 py-1 text-xs">
            <div className="w-8 h-8 rounded-lg border border-zinc-700 bg-[repeating-conic-gradient(#3f3f46_0%_25%,#18181b_0%_50%)] bg-[length:12px_12px]" />
            <div className="text-left">
              <span className="font-bold block text-blue-500">
                Transparent Cutout Active
              </span>
              <span className="text-[10px] opacity-75 block">
                The background is removed. Photo strip exports with clean transparent PNG alpha.
              </span>
            </div>
          </div>
        )}

        {/* 5. UPLOAD CUSTOM IMAGE SUB-PANEL */}
        {backgroundEffect.isCustomUpload && (
          <div className="flex items-center justify-between gap-3 py-1 px-2">
            <div className="flex items-center gap-3">
              <div className="w-16 h-12 rounded-xl overflow-hidden border border-blue-500 shadow relative">
                <img
                  src={backgroundEffect.imageUrl}
                  alt="Custom uploaded background"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="text-left text-xs">
                <span className="font-bold text-blue-500 block truncate max-w-[180px]">
                  {backgroundEffect.customUploadName || 'Custom Background'}
                </span>
                <span className="text-[10px] opacity-75">
                  Applied in live camera & photostrips
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-zinc-700 cursor-pointer transition-all flex items-center gap-1"
              >
                <Upload className="w-3 h-3" />
                <span>Replace</span>
              </button>
              <button
                onClick={handleRemoveCustomUpload}
                title="Remove custom background"
                className="p-1.5 rounded-xl text-rose-400 hover:bg-rose-500/20 border border-rose-500/30 cursor-pointer transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* 6. NONE / ORIGINAL */}
        {backgroundEffect.type === 'none' && (
          <div className="text-center py-0.5 text-[11px] text-zinc-400">
            Standard camera mode. Select an effect above to activate real-time AI background replacement.
          </div>
        )}
      </div>

      {/* Segmenter Status or Warning */}
      {segmenterError && (
        <div className="text-[11px] text-rose-400 bg-rose-500/10 px-3 py-1 rounded-full border border-rose-500/20">
          ⚠️ AI Segmenter Warning: {segmenterError}. Falling back to default feed.
        </div>
      )}
    </div>
  );
}
