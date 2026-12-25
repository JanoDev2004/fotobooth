import React from 'react';
import {
  Camera,
  Gift,
  ShieldAlert,
  CloudUpload,
  Sparkles,
  Copyright,
  Globe,
  AlertTriangle,
  Scale,
  UserCheck,
  Ban,
  RefreshCw,
  Gavel,
  Mail
} from 'lucide-react';
import { usePhotoboothStore } from '../stores/usePhotoboothStore';

/**
 * Public Terms of Service page accurately reflecting FOTO BOOTH's features,
 * optional cloud submissions, AI design assistant, technical limits, and legal terms.
 */
export default function TermsPage() {
  const { darkMode } = usePhotoboothStore();

  const cardClass = darkMode
    ? 'bg-[#121318]/95 border-zinc-800 text-zinc-100'
    : 'bg-white border-zinc-200 text-zinc-900 shadow-sm';

  const clauses = [
    {
      icon: Camera,
      title: '1. The Service & Eligibility',
      body: 'FOTO BOOTH is a free, browser-based web photobooth that lets you capture photos via your device camera, upload images, customize photo strips and 9:16 stage collages, use optional real-time Duo Mode with another participant, apply AI-assisted design suggestions, and download your creations. Public visitors do not need an account; administrative accounts are restricted to authorized operators. You must be at least 13 years old (or have permission from a parent or legal guardian) to use the Service.'
    },
    {
      icon: Gift,
      title: '2. Free Access',
      body: 'The Service is provided free of charge with no paid subscriptions or in-app purchases. We may modify, suspend, or discontinue any feature, layout, or tool at any time without prior notice.'
    },
    {
      icon: ShieldAlert,
      title: '3. Acceptable Use & Technical Limits',
      body: 'You agree not to misuse the Service. You must not upload or submit unlawful, defamatory, harassing, obscene, or infringing content, or content depicting anyone without their consent. You must not attempt to bypass rate limits (public submission and AI endpoints are limited to 100 requests per hour per IP), bot-protection checks (Cloudflare Turnstile), Duo Mode room limits (maximum 2 participants per room), or file upload limits (15 MB maximum per file; supported image formats only, plus SVG/PDF for feedback attachments).'
    },
    {
      icon: CloudUpload,
      title: '4. Your Content & Optional Cloud Submissions',
      body: 'You retain full ownership rights to the photos, custom backgrounds, and photostrips you capture, upload, or edit. Standard captures and edits are processed locally in your browser. If you choose to submit a finalized photostrip via "Save to Gallery" and check the consent agreement, you grant FOTO BOOTH a worldwide, non-exclusive, royalty-free, revocable license to store and display that photostrip on the Service (including the Homepage Hero showcase, if approved by an administrator). Feedback ratings, messages, optional names, and attachments may also be reviewed and featured publicly. You may request removal anytime by emailing janosins2004@gmail.com.'
    },
    {
      icon: Sparkles,
      title: '5. AI & Automated Features',
      body: 'FOTO BOOTH includes an optional AI design assistant powered by Google Gemini that generates layout, color, sticker, and SVG background suggestions from your text prompts (up to 1,000 characters), as well as in-browser MediaPipe vision effects. AI outputs are automated creative suggestions only; we do not guarantee their accuracy, uniqueness, or continuous availability. Please do not include sensitive personal information in AI prompts.'
    },
    {
      icon: Copyright,
      title: '6. Intellectual Property',
      body: 'All Service software, branding (FOTO BOOTH), logos, built-in templates, frame designs, curated sticker packs, and stage background library assets are owned by FOTO BOOTH or its licensors and are provided solely for your personal, non-commercial use within the Service.'
    },
    {
      icon: Globe,
      title: '7. Third-Party Services',
      body: 'Certain features rely on third-party providers, including Cloudinary (optional cloud media storage), Google Gemini (AI design generation), Cloudflare Turnstile (bot verification), and Google Fonts. Your use of features powered by those providers is also subject to their respective terms and privacy policies, and we are not responsible for third-party outages or changes.'
    },
    {
      icon: AlertTriangle,
      title: '8. Disclaimers of Warranty',
      body: 'The Service is provided "AS IS" and "AS AVAILABLE," without warranties of any kind, express or implied, including implied warranties of merchantability, fitness for a particular purpose, and non-infringement. We do not warrant that the Service will be uninterrupted, error-free, or that local browser drafts or cloud submissions will not be lost.'
    },
    {
      icon: Scale,
      title: '9. Limitation of Liability',
      body: 'To the maximum extent permitted by law, FOTO BOOTH and its operators shall not be liable for any indirect, incidental, special, consequential, or punitive damages, or any loss of data, photos, or profits arising out of or related to your use of the Service. Where liability cannot be excluded, our total aggregate liability shall not exceed the amount you paid to use the Service in the past 12 months (PHP 0 / USD 0).'
    },
    {
      icon: UserCheck,
      title: '10. Indemnification',
      body: 'You agree to indemnify and hold harmless FOTO BOOTH and its operators from any claims, damages, losses, or expenses (including reasonable legal fees) arising out of your submitted content, your violation of these Terms, or your infringement of any third-party rights.'
    },
    {
      icon: Ban,
      title: '11. Suspension & Termination',
      body: 'We may restrict access, rate-limit, moderate, hide, or permanently delete any submitted content—or terminate access to the Service—at any time if we believe you have violated these Terms or posed a security or legal risk.'
    },
    {
      icon: RefreshCw,
      title: '12. Changes to These Terms',
      body: 'We may update these Terms from time to time. Updates will be posted on this page with a revised "Last updated" date, and significant changes may be shared on our Announcements page. Continued use of the Service constitutes acceptance of the revised Terms.'
    },
    {
      icon: Gavel,
      title: '13. Governing Law & Venue',
      body: 'These Terms are governed by the laws of the Republic of the Philippines, without regard to conflict-of-law principles. Any disputes arising out of these Terms shall be brought exclusively in the courts located in Calamba City, Laguna, Philippines.'
    },
    {
      icon: Mail,
      title: '14. Contact Information',
      body: 'For questions, takedown requests, or legal notices, contact us at janosins2004@gmail.com, by phone at 09356235224, or at Calamba City, Laguna, Philippines.'
    }
  ];

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 relative overflow-x-clip">
      <div className="max-w-3xl mx-auto relative z-10 space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">Terms of Service</h1>
          <p className={`text-xs sm:text-sm ${darkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
            Last updated: December 25, 2026 • Terms governing your use of FOTO BOOTH.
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
