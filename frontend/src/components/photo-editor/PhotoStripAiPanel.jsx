import React, { useEffect, useRef, useState } from 'react';
import { Bot, Send, Undo2, RotateCcw, Wand2, Loader2, Check } from 'lucide-react';

const PROMPT_SUGGESTIONS = [
  'Starry night sky stage background with deep navy frame',
  'Kawaii pastel pink aesthetic with cute cat stickers',
  'Warm sunset gradient stage with golden retro filter',
  'Editorial B&W noir style with sleek midnight background',
];

function summarizeDesign(design) {
  if (!design) return [];
  const badges = [];
  if (design.stageBg) {
    if (design.stageBg.type === 'svg') badges.push('AI Art Stage BG');
    else if (design.stageBg.type === 'gradient') badges.push('Gradient BG');
    else if (design.stageBg.type === 'color') badges.push(`BG ${design.stageBg.color}`);
  }
  if (design.frameColor?.bg) {
    badges.push(`Frame ${design.frameColor.bg}`);
  }
  if (design.photoFilter) {
    badges.push(`Filter: ${design.photoFilter}`);
  }
  if (design.stripTransform) {
    badges.push('Strip Layout');
  }
  const stickerTotal = (design.stickers?.length || 0) + (design.customStickers?.length || 0);
  if (stickerTotal > 0) {
    badges.push(`+${stickerTotal} Sticker${stickerTotal > 1 ? 's' : ''}`);
  }
  return badges;
}

/**
 * Left-side Gemini AI Design Assistant chatbox for prompting photostrip
 * and stage background designs in real time.
 */
export default function PhotoStripAiPanel({
  darkMode,
  messages,
  isGenerating,
  promptCount = 0,
  maxPrompts = 3,
  onSendPrompt,
  onUndoMessage,
  onReapplyDesign,
  onClearChat,
}) {
  const [input, setInput] = useState('');
  const scrollRef = useRef(null);
  const isLimitReached = promptCount >= maxPrompts;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isGenerating]);

  const handleSubmit = (e) => {
    e?.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isGenerating || isLimitReached) return;
    setInput('');
    onSendPrompt(trimmed);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Scrollable Chat Messages */}
      <div
        ref={scrollRef}
        className="flex-1 min-h-0 overflow-y-auto no-scrollbar space-y-3 pr-0.5"
      >
        {messages.length === 0 ? (
          <div className="space-y-3 py-1">
            <div
              className={`rounded-2xl p-3.5 border ${
                darkMode
                  ? 'bg-zinc-900/70 border-zinc-800/80 text-zinc-200'
                  : 'bg-sky-50/70 border-sky-200/70 text-zinc-800'
              }`}
            >
              <div className="flex items-center gap-2 mb-1.5">
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center text-white shrink-0">
                  <Bot className="w-3.5 h-3.5" />
                </div>
                <span className="text-xs font-extrabold tracking-tight">Fotobooth AI</span>
              </div>
              <p className={`text-[11px] leading-relaxed ${darkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
                Describe the vibe, colors, filters, stickers, or custom stage background you want — I&apos;ll design your photostrip and stage automatically.
              </p>
            </div>

            <div className="space-y-1.5">
              <p
                className={`text-[10px] font-bold uppercase tracking-wider px-1 ${
                  darkMode ? 'text-zinc-500' : 'text-zinc-400'
                }`}
              >
                Try a prompt
              </p>
              <div className="flex flex-col gap-1.5">
                {PROMPT_SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    disabled={isGenerating || isLimitReached}
                    onClick={() => onSendPrompt(suggestion)}
                    className={`text-left text-[11px] font-semibold px-3 py-2 rounded-xl border transition-all cursor-pointer active:scale-[0.99] disabled:opacity-50 ${
                      darkMode
                        ? 'bg-zinc-900/60 border-zinc-800/80 hover:border-blue-500/50 hover:bg-zinc-800/80 text-zinc-300'
                        : 'bg-zinc-50 border-zinc-200/80 hover:border-blue-400 hover:bg-blue-50/50 text-zinc-700'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Wand2 className="w-3 h-3 text-blue-500 shrink-0" />
                      <span>{suggestion}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              const badges = !isUser ? summarizeDesign(msg.design) : [];

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      isUser
                        ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white rounded-br-sm shadow-md shadow-blue-500/20'
                        : msg.isError
                          ? darkMode
                            ? 'bg-red-950/50 border border-red-800/60 text-red-200 rounded-bl-sm'
                            : 'bg-red-50 border border-red-200 text-red-700 rounded-bl-sm'
                          : darkMode
                            ? 'bg-zinc-900/85 border border-zinc-800 text-zinc-100 rounded-bl-sm'
                            : 'bg-zinc-100/90 border border-zinc-200/80 text-zinc-800 rounded-bl-sm'
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words">{msg.content}</p>

                    {badges.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {badges.map((badge, idx) => (
                          <span
                            key={`${msg.id}-b-${idx}`}
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              darkMode
                                ? 'bg-blue-500/15 text-blue-300 border border-blue-500/30'
                                : 'bg-blue-100/80 text-blue-700 border border-blue-200'
                            }`}
                          >
                            <Check className="w-2.5 h-2.5" />
                            {badge}
                          </span>
                        ))}
                      </div>
                    )}

                    {!isUser && !msg.isError && msg.design && (
                      <div className="flex items-center gap-2 mt-2 pt-1.5 border-t border-zinc-500/15">
                        {msg.snapshot && !msg.undone && (
                          <button
                            type="button"
                            onClick={() => onUndoMessage(msg.id)}
                            className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-lg transition-colors cursor-pointer ${
                              darkMode
                                ? 'hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200'
                                : 'hover:bg-zinc-200/80 text-zinc-500 hover:text-zinc-800'
                            }`}
                          >
                            <Undo2 className="w-3 h-3" />
                            <span>Undo</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onReapplyDesign(msg.design)}
                          className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-lg transition-colors cursor-pointer ${
                            darkMode
                              ? 'hover:bg-zinc-800 text-blue-400 hover:text-blue-300'
                              : 'hover:bg-blue-100/70 text-blue-600 hover:text-blue-700'
                          }`}
                        >
                          <Wand2 className="w-3 h-3" />
                          <span>{msg.undone ? 'Re-apply' : 'Apply again'}</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {isGenerating && (
              <div className="flex items-start">
                <div
                  className={`rounded-2xl rounded-bl-sm px-3.5 py-2.5 text-xs flex items-center gap-2 border ${
                    darkMode
                      ? 'bg-zinc-900/85 border-zinc-800 text-zinc-300'
                      : 'bg-zinc-100/90 border-zinc-200/80 text-zinc-700'
                  }`}
                >
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-500" />
                  <span className="font-semibold">Designing with Gemini AI...</span>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Bottom Prompt Input */}
      <form
        onSubmit={handleSubmit}
        className={`mt-3 pt-3 border-t shrink-0 space-y-2 ${
          darkMode ? 'border-zinc-800/80' : 'border-zinc-200/80'
        }`}
      >
        <div className="flex items-center justify-between gap-2 px-1">
          <span
            className={`text-[10px] font-bold ${
              isLimitReached
                ? 'text-amber-500'
                : darkMode
                ? 'text-zinc-500'
                : 'text-zinc-400'
            }`}
          >
            {isLimitReached
              ? `Prompt limit reached (${maxPrompts}/${maxPrompts})`
              : `${promptCount}/${maxPrompts} prompts used`}
          </span>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={onClearChat}
              disabled={isGenerating}
              className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md transition-colors cursor-pointer disabled:opacity-40 ${
                darkMode
                  ? 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/70'
                  : 'text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100'
              }`}
            >
              <RotateCcw className="w-2.5 h-2.5" />
              <span>New chat</span>
            </button>
          )}
        </div>

        {isLimitReached && (
          <div
            className={`rounded-xl px-3 py-2 text-[11px] font-semibold border ${
              darkMode
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                : 'bg-amber-50 border-amber-200 text-amber-700'
            }`}
          >
            You&apos;ve reached the limit of {maxPrompts} AI prompts. It will reset after 24 hours.
          </div>
        )}

        <div
          className={`flex items-end gap-2 rounded-2xl border p-2 transition-colors ${
            isLimitReached
              ? darkMode
                ? 'bg-zinc-900/40 border-zinc-800/60 opacity-60'
                : 'bg-zinc-100 border-zinc-200/80 opacity-60'
              : darkMode
              ? 'bg-zinc-900/80 border-zinc-800 focus-within:border-blue-500/70'
              : 'bg-zinc-50 border-zinc-200 focus-within:border-blue-500/70'
          }`}
        >
          <textarea
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isGenerating || isLimitReached}
            placeholder={
              isLimitReached
                ? `Prompt limit reached (${maxPrompts}/${maxPrompts})`
                : 'Describe your photostrip & stage bg...'
            }
            className={`flex-1 resize-none bg-transparent text-xs outline-none px-1.5 py-1 max-h-24 no-scrollbar disabled:cursor-not-allowed ${
              darkMode
                ? 'text-zinc-100 placeholder:text-zinc-500'
                : 'text-zinc-900 placeholder:text-zinc-400'
            }`}
          />
          <button
            type="submit"
            disabled={!input.trim() || isGenerating || isLimitReached}
            aria-label="Send prompt to AI"
            className="p-2.5 rounded-xl bg-gradient-to-r from-sky-400 to-blue-600 hover:from-sky-500 hover:to-blue-700 text-white shadow-md shadow-blue-500/25 transition-all cursor-pointer active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
          >
            {isGenerating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
