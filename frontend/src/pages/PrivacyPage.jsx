import React from 'react';
import { ShieldCheck, Camera, Database, BarChart3, MessageSquare } from 'lucide-react';
import { usePhotoboothStore } from '../stores/usePhotoboothStore';

/**
 * Public Privacy Policy page explaining local browser photo processing,
 * anonymous feedback IDs, and privacy-respecting page analytics.
 */
export default function PrivacyPage() {
  const { darkMode } = usePhotoboothStore();

  const cardClass = darkMode
    ? 'bg-[#121318]/95 border-zinc-800 text-zinc-100'
    : 'bg-white border-zinc-200 text-zinc-900 shadow-sm';

  const sections = [
    {
      icon: Camera,
      title: '1. Camera & Photo Processing',
      body: 'Your camera feed and captured photostrips are processed directly inside your browser. Unless you explicitly export/download them or save them locally on your own device, your photos remain under your control.'
    },
    {
      icon: Database,
      title: '2. Local Draft Storage',
      body: 'Your active photo captures, stage backgrounds, stickers, and strip positions may be cached locally in your browser (IndexedDB and localStorage) so your edits are not lost if you refresh the page.'
    },
    {
      icon: MessageSquare,
      title: '3. Anonymous Feedback',
      body: 'After downloading a strip, you may optionally submit a star rating and message. No name, email address, or personal account is required—the system assigns a random anonymous User ID (e.g., User-XXXXXX).'
    },
    {
      icon: BarChart3,
      title: '4. Anonymous Site Analytics',
      body: 'We record anonymous daily visitor counts and aggregate page opens/exits to understand which pages help users most and improve website performance. No raw personal identities are stored.'
    }
  ];

  return (
    <div className="min-h-screen pt-12 pb-16 px-4 relative overflow-x-clip">
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div
          className={`absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[780px] h-[520px] rounded-full blur-[160px] ${
            darkMode ? 'bg-blue-600/20' : 'bg-sky-400/20'
          }`}
        />
      </div>

      <div className="max-w-3xl mx-auto relative z-10 space-y-6">
        <div className="text-center space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-widest bg-blue-500/12 text-blue-500">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Legal & Privacy</span>
          </span>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">Privacy Policy</h1>
          <p className={`text-xs sm:text-sm ${darkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
            Last updated: 2026 • How foto booth handles your photos, feedback, and site visits.
          </p>
        </div>

        <div className={`rounded-3xl border p-6 sm:p-8 space-y-6 ${cardClass}`}>
          {sections.map((sec) => {
            const Icon = sec.icon;
            return (
              <div key={sec.title} className="space-y-1.5">
                <h2 className="text-sm sm:text-base font-extrabold flex items-center gap-2 text-blue-500">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{sec.title}</span>
                </h2>
                <p className={`text-xs sm:text-sm leading-relaxed ${darkMode ? 'text-zinc-300' : 'text-zinc-600'}`}>
                  {sec.body}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
