import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Home, Sun, Moon } from 'lucide-react';
import ChooseLayoutView from '../components/ChooseLayoutView';
import { usePhotoboothStore } from '../stores/usePhotoboothStore';

export default function ChooseLayoutPage() {
  const navigate = useNavigate();
  const {
    currentStep,
    setSelectedTemplate,
    setStep,
    capturedPhotos,
    clearCapturedPhotos,
    darkMode,
    toggleDarkMode
  } = usePhotoboothStore();

  const handleConfirmLayout = (template) => {
    setSelectedTemplate(template);
    if (currentStep === 'camera') {
      if (capturedPhotos.length > 0 && capturedPhotos.length !== (template?.shots || 4)) {
        clearCapturedPhotos();
      }
      setStep('camera');
    } else if (capturedPhotos.length > 0) {
      setStep('editor');
    } else {
      setStep('camera');
    }
    navigate('/booth');
  };

  const handleBack = () => {
    if (capturedPhotos.length > 0) {
      navigate('/booth');
    } else {
      navigate('/');
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      {/* Top Header Navigation Bar (Specific to Layout Page) */}
      <header className="w-full max-w-6xl mx-auto px-4 pt-4 pb-2 flex items-center justify-between z-20">
        <button
          onClick={handleBack}
          className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border ${
            darkMode
              ? 'bg-zinc-900/90 hover:bg-zinc-800 text-zinc-300 border-zinc-800'
              : 'bg-white/95 hover:bg-zinc-100 text-zinc-700 border-zinc-200 shadow-sm'
          }`}
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{capturedPhotos.length > 0 ? 'Back to Booth' : 'Home'}</span>
        </button>

        {/* Brand Logo in Center */}
        <button
          onClick={() => navigate('/')}
          className="hover:opacity-85 transition-opacity cursor-pointer flex items-center"
        >
          <img
            src="/logos/logo.png"
            alt="foto booth"
            className={`h-8 md:h-9 w-auto object-contain ${
              darkMode ? 'invert drop-shadow-[0_0_8px_rgba(255,255,255,0.25)]' : ''
            }`}
          />
        </button>

        {/* Right: Theme Toggle */}
        <button
          onClick={toggleDarkMode}
          title={darkMode ? 'Light Mode' : 'Dark Mode'}
          className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer border ${
            darkMode
              ? 'bg-zinc-800 hover:bg-zinc-700 text-sky-400 border-zinc-700'
              : 'bg-white hover:bg-zinc-100 text-zinc-700 border-zinc-200 shadow-sm'
          }`}
        >
          {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
        </button>
      </header>

      {/* Main Choose Layout Component View */}
      <main className="flex-1 flex flex-col justify-center">
        <ChooseLayoutView
          onConfirmLayout={handleConfirmLayout}
          onBack={handleBack}
        />
      </main>
    </div>
  );
}
