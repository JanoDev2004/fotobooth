import React, { useState } from 'react';
import { Users, Copy, Check, Link2, X, Loader2, LogOut } from 'lucide-react';

export default function DuoConnectModal({
  isOpen,
  onClose,
  status,
  roomCode,
  error,
  onCreateRoom,
  onJoinRoom,
  onLeaveRoom,
  darkMode
}) {
  const [joinInput, setJoinInput] = useState('');
  const [copiedType, setCopiedType] = useState(null);

  if (!isOpen) return null;

  const handleCopy = (value, type) => {
    navigator.clipboard?.writeText(value);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 1500);
  };

  const inviteUrl =
    typeof window !== 'undefined' && roomCode
      ? `${window.location.origin}/booth?duo=${roomCode}`
      : '';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div
        className={`w-full max-w-md rounded-3xl border p-6 shadow-2xl space-y-5 relative ${
          darkMode
            ? 'bg-zinc-900 border-zinc-800 text-zinc-100'
            : 'bg-white border-zinc-200 text-zinc-900'
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-2xl bg-blue-500/15 text-blue-500 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black tracking-tight">Duo Booth Connect</h2>
              <p className={`text-xs ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                Snap a live split-screen strip with a friend
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className={`p-1.5 rounded-full cursor-pointer transition-colors ${
              darkMode ? 'hover:bg-zinc-800 text-zinc-400' : 'hover:bg-zinc-100 text-zinc-500'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-semibold">
            {error}
          </div>
        )}

        {roomCode ? (
          <div className="space-y-4">
            <div
              className={`p-4 rounded-2xl border text-center space-y-2 ${
                darkMode ? 'bg-zinc-950/70 border-zinc-800' : 'bg-zinc-50 border-zinc-200'
              }`}
            >
              <span className="text-[11px] font-bold uppercase tracking-widest text-zinc-400 block">
                Your Duo Room Code
              </span>
              <div className="text-3xl font-black tracking-[0.25em] text-blue-500 select-all">
                {roomCode}
              </div>
              <div className="flex items-center justify-center gap-2 pt-1">
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full ${
                    status === 'connected'
                      ? 'bg-emerald-500/15 text-emerald-400'
                      : 'bg-amber-500/15 text-amber-400'
                  }`}
                >
                  {status === 'connected' ? (
                    <>
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      Partner Connected!
                    </>
                  ) : (
                    <>
                      <Loader2 className="w-3 h-3 animate-spin" />
                      Waiting for partner to join...
                    </>
                  )}
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleCopy(roomCode, 'code')}
                className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  darkMode
                    ? 'bg-zinc-800 hover:bg-zinc-700 border-zinc-700 text-zinc-100'
                    : 'bg-zinc-100 hover:bg-zinc-200 border-zinc-200 text-zinc-800'
                }`}
              >
                {copiedType === 'code' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedType === 'code' ? 'Copied Code' : 'Copy Code'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleCopy(inviteUrl, 'link')}
                className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  darkMode
                    ? 'bg-zinc-800 hover:bg-zinc-700 border-zinc-700 text-zinc-100'
                    : 'bg-zinc-100 hover:bg-zinc-200 border-zinc-200 text-zinc-800'
                }`}
              >
                {copiedType === 'link' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Link2 className="w-3.5 h-3.5" />}
                <span>{copiedType === 'link' ? 'Copied Link' : 'Copy Invite Link'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onLeaveRoom}
              className="w-full py-2.5 px-4 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-400 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Disconnect Duo</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <button
              type="button"
              onClick={onCreateRoom}
              className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-sky-400 to-blue-600 hover:from-sky-500 hover:to-blue-700 text-white text-sm font-black shadow-lg shadow-blue-500/30 transition-all cursor-pointer"
            >
              Create Duo Room
            </button>

            <div className="relative flex items-center justify-center">
              <div className={`w-full border-t ${darkMode ? 'border-zinc-800' : 'border-zinc-200'}`} />
              <span
                className={`px-3 text-[11px] font-bold uppercase tracking-wider ${
                  darkMode ? 'bg-zinc-900 text-zinc-500' : 'bg-white text-zinc-400'
                }`}
              >
                Or join friend
              </span>
              <div className={`w-full border-t ${darkMode ? 'border-zinc-800' : 'border-zinc-200'}`} />
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={joinInput}
                onChange={(e) => setJoinInput(e.target.value.toUpperCase())}
                onKeyDown={(e) => e.key === 'Enter' && onJoinRoom(joinInput)}
                placeholder="ENTER CODE"
                className={`flex-1 rounded-xl px-3.5 py-2.5 text-sm font-mono font-bold uppercase tracking-widest focus:outline-none focus:border-blue-500 border ${
                  darkMode
                    ? 'bg-zinc-950 border-zinc-800 text-zinc-100 placeholder:text-zinc-600'
                    : 'bg-zinc-50 border-zinc-200 text-zinc-900 placeholder:text-zinc-400'
                }`}
              />
              <button
                type="button"
                onClick={() => onJoinRoom(joinInput)}
                disabled={status === 'connecting'}
                className="px-5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-black transition-colors cursor-pointer disabled:opacity-50"
              >
                {status === 'connecting' ? 'Joining...' : 'Join'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
