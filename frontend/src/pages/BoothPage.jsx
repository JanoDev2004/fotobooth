import React, { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, Sun, Moon, LayoutGrid, Users } from 'lucide-react';
import CameraView from '../components/CameraView';
import PhotoStripEditor from '../components/PhotoStripEditor';
import { usePhotoboothStore } from '../stores/usePhotoboothStore';

export default function BoothPage() {
  const navigate = useNavigate();
  const {
    currentStep,
    darkMode,
    toggleDarkMode,
    isDraftHydrated,
    hydrateBoothDraft
  } = usePhotoboothStore();

  useEffect(() => {
    hydrateBoothDraft();
  }, [hydrateBoothDraft]);

  const [isDuoModalOpen, setIsDuoModalOpen] = useState(false);
  const [duoBadge, setDuoBadge] = useState({ status: 'idle', roomCode: '' });

  const handleCloseDuoModal = useCallback(() => {
    setIsDuoModalOpen(false);
  }, []);

  const handleDuoStateChange = useCallback((next) => {
    setDuoBadge((prev) =>
      prev.status === next.status && prev.roomCode === next.roomCode ? prev : next
    );
  }, []);

  return (
    <div className="flex-1 flex flex-col min-h-screen relative overflow-x-clip">
      {/* Central Blue Ambient Glow – page-level so it's visible behind all content */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div
          className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[650px] rounded-full blur-[180px] transition-colors duration-500 ${
            darkMode
              ? 'bg-gradient-to-tr from-blue-600/25 via-sky-500/20 to-blue-500/25'
              : 'bg-gradient-to-tr from-sky-400/25 via-blue-400/20 to-sky-300/20'
          }`}
        />
        <div
          className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[350px] rounded-full blur-[100px] transition-colors duration-500 ${
            darkMode ? 'bg-sky-400/15' : 'bg-blue-400/15'
          }`}
        />
      </div>
      {/* Top Sticky Header for Camera Step Only */}
      {currentStep === 'camera' && (
        <header
          className="sticky top-0 z-50 w-full"
        >
          <div className="w-full max-w-7xl mx-auto px-2 sm:px-4 py-2 sm:py-2.5 flex items-center justify-between text-xs gap-1 sm:gap-2">
            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
              {/* Back to Home */}
              <button
                type="button"
                onClick={() => navigate('/')}
                title="Return to Home"
                className={`p-1.5 sm:px-3 sm:py-1.5 rounded-full font-bold transition-all flex items-center gap-1.5 cursor-pointer border shrink-0 ${
                  darkMode
                    ? 'bg-zinc-900/90 hover:bg-zinc-800 text-zinc-300 border-zinc-800'
                    : 'bg-white hover:bg-zinc-100 text-zinc-700 border-zinc-200 shadow-xs'
                }`}
              >
                <Home className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Home</span>
              </button>

              {/* Change Frame Layout */}
              <button
                type="button"
                onClick={() => navigate('/choose-layout')}
                className={`px-2.5 py-1.5 rounded-full font-bold transition-all flex items-center gap-1.5 cursor-pointer border shrink-0 ${
                  darkMode
                    ? 'bg-zinc-900/90 hover:bg-zinc-800 text-zinc-300 hover:text-sky-400 border-zinc-800'
                    : 'bg-white hover:bg-zinc-100 text-zinc-700 hover:text-blue-600 border-zinc-200 shadow-xs'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                <span className="text-[11px] sm:text-xs">Layout</span>
              </button>
            </div>

            {/* Right: Duo Connect Button alongside Theme Toggle */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsDuoModalOpen(true)}
                title="Connect with a friend for Duo mode"
                className={`px-3 py-1.5 rounded-full font-bold transition-all flex items-center gap-1.5 cursor-pointer border ${
                  duoBadge.status === 'connected'
                    ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40'
                    : duoBadge.roomCode
                    ? 'bg-blue-500/15 text-sky-400 border-blue-500/40'
                    : darkMode
                    ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border-zinc-700'
                    : 'bg-white hover:bg-zinc-100 text-zinc-800 border-zinc-200 shadow-xs'
                }`}
              >
                <Users className="w-3.5 h-3.5 text-blue-500" />
                <span>
                  {duoBadge.status === 'connected'
                    ? 'Duo Live'
                    : duoBadge.roomCode
                    ? `Duo: ${duoBadge.roomCode}`
                    : 'Duo'}
                </span>
                {duoBadge.status === 'connected' && (
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                )}
              </button>

              <button
                type="button"
                onClick={toggleDarkMode}
                title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-all cursor-pointer border ${
                  darkMode
                    ? 'bg-zinc-800 hover:bg-zinc-700 text-sky-400 border-zinc-700'
                    : 'bg-white hover:bg-zinc-100 text-zinc-700 border-zinc-200 shadow-xs'
                }`}
              >
                {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Main Flow: CameraView OR single-page PhotoStripEditor */}
      <main
        className={`flex-1 flex flex-col items-center w-full overflow-x-hidden relative z-10 ${
          currentStep === 'camera' ? 'py-4 sm:py-6' : 'lg:h-screen lg:overflow-hidden'
        }`}
      >
        {!isDraftHydrated ? (
          <div className="flex-1 flex items-center justify-center min-h-[60vh]">
            <div className="w-8 h-8 rounded-full border-3 border-blue-500 border-t-transparent animate-spin" />
          </div>
        ) : currentStep === 'camera' ? (
          <CameraView
            isDuoModalOpen={isDuoModalOpen}
            onCloseDuoModal={handleCloseDuoModal}
            onDuoStateChange={handleDuoStateChange}
          />
        ) : (
          <PhotoStripEditor />
        )}
      </main>
    </div>
  );
}
