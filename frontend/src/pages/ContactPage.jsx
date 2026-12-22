import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import toast from 'react-hot-toast';
import { usePhotoboothStore } from '../stores/usePhotoboothStore';
import FooterSection from '../components/home/FooterSection';

export default function ContactPage() {
  const { darkMode } = usePhotoboothStore();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !message.trim()) {
      toast.error('Please fill in your name, email, and message.');
      return;
    }
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
      toast.success('Message sent! Our studio team will get back to you soon.');
      setFullName('');
      setEmail('');
      setPhone('');
      setMessage('');
    }, 450);
  };

  const contactItems = [
    { icon: Mail, label: 'janosins2004@gmail.com' },
    { icon: MapPin, label: 'Calamba City, Laguna' },
    { icon: Phone, label: '09356235224' }
  ];

  const inputClass = `w-full px-4 py-3 rounded-2xl border text-sm outline-none transition-colors ${
    darkMode
      ? 'bg-zinc-950/80 border-zinc-800 focus:border-sky-500/60 text-zinc-100 placeholder:text-zinc-500'
      : 'bg-white border-zinc-200/80 focus:border-blue-500/60 text-zinc-900 placeholder:text-zinc-400'
  }`;

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-clip">
      {/* Subtle Ambient Blue Glow */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div
          className={`absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[780px] h-[520px] rounded-full blur-[160px] ${
            darkMode ? 'bg-blue-600/15' : 'bg-sky-400/15'
          }`}
        />
      </div>

      <div className="flex-1 w-full max-w-6xl mx-auto px-6 pt-28 pb-20 relative z-10 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Heading, Copy & Studio Contact Details */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 flex flex-col justify-between space-y-10 pt-2"
          >
            <div className="space-y-4">
              <h1
                className={`text-4xl sm:text-5xl md:text-6xl font-black tracking-tight leading-[1.05] ${
                  darkMode ? 'text-white' : 'text-zinc-950'
                }`}
              >
                Get in{' '}
                <span className="bg-gradient-to-r from-sky-400 to-blue-600 bg-clip-text text-transparent">
                  touch
                </span>{' '}
                with us
              </h1>
              <p
                className={`text-sm sm:text-base max-w-md leading-relaxed ${
                  darkMode ? 'text-zinc-400' : 'text-zinc-600'
                }`}
              >
                Have questions, layout requests, or feedback about our free web photobooth? Send us a message anytime and we&apos;ll be happy to help.
              </p>
            </div>

            <div className="pt-2">
              {contactItems.map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className={`flex items-center gap-3.5 py-4 border-b ${
                    darkMode ? 'border-zinc-800/80' : 'border-zinc-300/80'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      darkMode ? 'text-sky-400' : 'text-blue-600'
                    }`}
                  />
                  <span
                    className={`text-sm font-medium ${
                      darkMode ? 'text-zinc-200' : 'text-zinc-800'
                    }`}
                  >
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right Column: Contact Form Card */}
          <motion.form
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            onSubmit={handleSubmit}
            className={`lg:col-span-7 rounded-3xl border p-6 sm:p-8 space-y-5 ${
              darkMode
                ? 'bg-[#121318]/95 border-zinc-800 text-zinc-100 shadow-2xl'
                : 'bg-white/95 border-zinc-200/80 text-zinc-900 shadow-[0_14px_40px_rgba(15,23,42,0.06)]'
            }`}
          >
            <div className="space-y-1.5">
              <label
                htmlFor="contact-full-name"
                className={`text-xs font-bold block ${
                  darkMode ? 'text-zinc-300' : 'text-zinc-700'
                }`}
              >
                Full Name
              </label>
              <input
                id="contact-full-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter Your Full Name"
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="contact-email"
                className={`text-xs font-bold block ${
                  darkMode ? 'text-zinc-300' : 'text-zinc-700'
                }`}
              >
                Email Address
              </label>
              <input
                id="contact-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter Your Email Address"
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="contact-phone"
                className={`text-xs font-bold block ${
                  darkMode ? 'text-zinc-300' : 'text-zinc-700'
                }`}
              >
                Phone Number <span className="font-normal opacity-60">(Optional)</span>
              </label>
              <input
                id="contact-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter Your Phone Number"
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="contact-message"
                className={`text-xs font-bold block ${
                  darkMode ? 'text-zinc-300' : 'text-zinc-700'
                }`}
              >
                Message
              </label>
              <textarea
                id="contact-message"
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write Your Message Here"
                className={`${inputClass} resize-none`}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-sky-400 to-blue-600 hover:from-sky-500 hover:to-blue-700 shadow-lg shadow-blue-500/25 transition-all hover:-translate-y-0.5 active:scale-95 cursor-pointer disabled:opacity-60"
              >
                <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {submitted && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-500">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>We received your message!</span>
                </span>
              )}
            </div>
          </motion.form>
        </div>
      </div>

      <FooterSection />
    </div>
  );
}
