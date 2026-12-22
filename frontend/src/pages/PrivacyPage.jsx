import React from 'react';
import { Camera, CloudUpload, Database, MessageSquare, BarChart3 } from 'lucide-react';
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
      title: '1. Camera & Local Photo Processing',
      body: 'Your camera feed and captured photostrips are processed directly inside your browser. Unless you explicitly choose to save a photostrip to our cloud gallery, your photos remain strictly on your own device.'
    },
    {
      icon: CloudUpload,
      title: '2. Optional Cloud Gallery Saving & Hero Feature',
      body: 'If you click "Save" in the photostrip editor and explicitly check the permission agreement, your finalized 9:16 photostrip image—along with any optional title, caption, or name you provide—is uploaded to our cloud storage and database. Saved photostrips stay hidden until an administrator enables them for display in the Homepage Hero showcase. You may request removal at any time through our Contact page.'
    },
    {
      icon: Database,
      title: '3. Local Draft Storage',
      body: 'Your active photo captures, stage backgrounds, stickers, and strip positions may be cached locally in your browser (IndexedDB and localStorage) so your edits are not lost if you refresh the page.'
    },
    {
      icon: MessageSquare,
      title: '4. Feedback & Optional Full Name',
      body: 'When submitting a star rating and message, you may optionally enter your Full Name or leave it blank to remain anonymous under a system-generated ID (e.g., User-XXXXXX). Featured feedback may be shown publicly on the homepage and feedback page.'
    },
    {
      icon: BarChart3,
      title: '5. Contact Inquiries & Site Analytics',
      body: 'Information you share via the Contact page (name, email, optional phone number, and message) is used only to respond to your inquiry. We also record anonymous daily visitor counts and aggregate page opens/exits to improve website performance without tracking personal identities.'
    }
  ];

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 relative overflow-x-clip">
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div
          className={`absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[780px] h-[520px] rounded-full blur-[160px] ${
            darkMode ? 'bg-blue-600/20' : 'bg-sky-400/20'
          }`}
        />
      </div>

      <div className="max-w-3xl mx-auto relative z-10 space-y-6">
        <div className="text-center space-y-2">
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
