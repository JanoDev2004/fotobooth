import React from 'react';
import { FileText, Camera, Image, CloudUpload, AlertCircle } from 'lucide-react';
import { usePhotoboothStore } from '../stores/usePhotoboothStore';

/**
 * Public Terms of Use page outlining acceptable usage, uploaded content,
 * and service availability for foto booth.
 */
export default function TermsPage() {
  const { darkMode } = usePhotoboothStore();

  const cardClass = darkMode
    ? 'bg-[#121318]/95 border-zinc-800 text-zinc-100'
    : 'bg-white border-zinc-200 text-zinc-900 shadow-sm';

  const clauses = [
    {
      icon: Camera,
      title: '1. Free Personal & Event Use',
      body: 'foto booth is a free web photobooth provided for creating, customizing, and downloading personalized photo strips and story collages for personal, social, and event memories.'
    },
    {
      icon: Image,
      title: '2. Uploaded Photos & Backgrounds',
      body: 'You retain full rights to the photos, saved strips, and custom background images you upload or capture. Please only upload content that you own or have permission to use.'
    },
    {
      icon: CloudUpload,
      title: '3. Cloud Gallery & Homepage Hero Permission',
      body: 'Saving a photostrip to the cloud gallery is completely optional. By confirming the permission modal before saving, you grant foto booth a non-exclusive license to store your finalized photostrip and display it in the Homepage Hero showcase if approved by an administrator. Administrators may hide or remove submissions at their discretion, and you can request removal anytime via our Contact page.'
    },
    {
      icon: AlertCircle,
      title: '4. Respectful Feedback & Community Content',
      body: 'When submitting ratings, messages, or optional names in feedback or cloud gallery submissions, please keep content appropriate and respectful. Administrators may moderate, hide, or remove inappropriate submissions.'
    },
    {
      icon: FileText,
      title: '5. Service Updates & Availability',
      body: 'We continually improve layouts, filters, and tools and may update or maintain features at any time. Significant changes are shared on our Updates page.'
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
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">Terms of Use</h1>
          <p className={`text-xs sm:text-sm ${darkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
            Last updated: 2026 • Simple guidelines for using foto booth.
          </p>
        </div>

        <div className={`rounded-3xl border p-6 sm:p-8 space-y-6 ${cardClass}`}>
          {clauses.map((clause) => {
            const Icon = clause.icon;
            return (
              <div key={clause.title} className="space-y-1.5">
                <h2 className="text-sm sm:text-base font-extrabold flex items-center gap-2 text-blue-500">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{clause.title}</span>
                </h2>
                <p className={`text-xs sm:text-sm leading-relaxed ${darkMode ? 'text-zinc-300' : 'text-zinc-600'}`}>
                  {clause.body}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
