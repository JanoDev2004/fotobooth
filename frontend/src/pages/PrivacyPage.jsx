import React from 'react';
import {
  Camera,
  CloudUpload,
  BarChart3,
  Globe,
  Trash2,
  ShieldCheck,
  RefreshCw,
  Mail
} from 'lucide-react';
import { usePhotoboothStore } from '../stores/usePhotoboothStore';

/**
 * Public Privacy Policy page accurately reflecting FOTO BOOTH's local browser processing,
 * optional cloud submissions, AI prompts, privacy-respecting analytics, and deletion controls.
 */
export default function PrivacyPage() {
  const { darkMode } = usePhotoboothStore();

  const cardClass = darkMode
    ? 'bg-[#121318]/95 border-zinc-800 text-zinc-100'
    : 'bg-white border-zinc-200 text-zinc-900 shadow-sm';

  const sections = [
    {
      icon: Camera,
      title: '1. Information Processed Locally (No Upload by Default)',
      body: 'Your webcam feed, captured photos, uploaded background or strip images, filters, and AR effects (powered by MediaPipe) are processed directly inside your browser. Unless you explicitly choose to submit a finalized photostrip to our cloud gallery, your photos are not uploaded to our servers. Active editing drafts are cached locally in your browser (IndexedDB and sessionStorage) and cleared when your tab session ends, while theme preferences and unread-announcement states are stored in localStorage.'
    },
    {
      icon: CloudUpload,
      title: '2. Information You Voluntarily Submit',
      body: 'If you click "Save to Gallery" and confirm the consent agreement, we collect your finalized photostrip image (up to 15 MB) along with any optional title, caption, or display name you enter (defaulting to "Anonymous"). Submissions are stored in Cloudinary and our database and remain hidden unless approved by an administrator for the Homepage Hero showcase. When you submit feedback or recommendations, we store your 1–5 star rating, message (up to 1,500 characters), optional name, and optional attachment (up to 15 MB) under a random anonymous ID (e.g., User-XXXXXX). In Duo Mode, temporary room codes and WebRTC signaling messages are relayed in memory via Socket.io to pair up to 2 devices and discarded when the session ends. In Fotobooth AI, your text prompts (up to 1,000 characters), recent chat turns, and stage styling state are sent to Google Gemini to generate design suggestions—please avoid entering sensitive personal data in AI prompts.'
    },
    {
      icon: BarChart3,
      title: '3. Automatic Technical & Analytics Data',
      body: 'On public pages, we record page opens and exits, time spent on a page, referring URL, browser user-agent (up to 300 characters), and a visitor identifier. When no client ID is provided, the server generates a one-way SHA-256 hash of your IP address and user-agent so raw IP addresses are not stored in our analytics database. IP addresses are processed transiently in memory for rate limiting (100 requests per hour on submission and AI routes) and Cloudflare Turnstile bot protection. Public users do not log in and receive no authentication cookies; strictly necessary httpOnly JWT cookies are used only for authorized administrator accounts.'
    },
    {
      icon: Globe,
      title: '4. Third-Party Services',
      body: 'Specific features rely on third-party providers: Cloudinary (optional cloud media storage), Google Gemini API (AI photostrip design generation), Cloudflare Turnstile (bot verification), and Google Fonts (typography). Each provider processes data under its own privacy policy.'
    },
    {
      icon: Trash2,
      title: '5. Data Retention & Deletion',
      body: 'You can clear IndexedDB, localStorage, and sessionStorage in your browser settings at any time. Cloud gallery submissions, feedback, and aggregate analytics are retained as needed to operate the Service or until you request removal. Administrators can permanently delete submitted photostrips and feedback (including Cloudinary assets) upon request.'
    },
    {
      icon: ShieldCheck,
      title: '6. Children’s Privacy',
      body: 'The Service is not directed to children under 13, and we do not knowingly collect personal information from children without parental consent.'
    },
    {
      icon: RefreshCw,
      title: '7. Changes to This Policy',
      body: 'We may update this Privacy Policy from time to time and will post the revised version on this page with an updated "Last updated" date.'
    },
    {
      icon: Mail,
      title: '8. Contact Us',
      body: 'To request removal of a cloud-saved photostrip or feedback submission, or to ask privacy questions, contact us at janosins2004@gmail.com, by phone at 09356235224, or at Calamba City, Laguna, Philippines.'
    }
  ];

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 relative overflow-x-clip">
      <div className="max-w-3xl mx-auto relative z-10 space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">Privacy Policy</h1>
          <p className={`text-xs sm:text-sm ${darkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
            Last updated: December 25, 2026 • How FOTO BOOTH handles your photos, feedback, and site visits.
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
