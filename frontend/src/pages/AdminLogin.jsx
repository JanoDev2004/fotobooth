import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  Sun,
  Moon,
  AlertCircle
} from 'lucide-react';
import { useAuthStore } from '../stores/useAuthStore';
import { usePhotoboothStore } from '../stores/usePhotoboothStore';
import TurnstileWidget, { getTurnstileSiteKey } from '../components/TurnstileWidget';

export default function AdminLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAdmin, login, loading } = useAuthStore();
  const { darkMode, toggleDarkMode } = usePhotoboothStore();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [turnstileActive, setTurnstileActive] = useState(false);

  // Target route to return to after login
  const from = location.state?.from?.pathname || '/admin/dashboard';

  // If already authenticated as admin, jump to destination
  useEffect(() => {
    if (user && isAdmin) {
      navigate(from, { replace: true });
    }
  }, [user, isAdmin, navigate, from]);

  const handleChange = (e) => {
    const nextValue = e.target.value;
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: nextValue,
    }));
    if (nextValue.trim().length > 0 && !turnstileActive) {
      setTurnstileActive(true);
    }
    if (formError) setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!formData.email.trim() || !formData.password) {
      setFormError('Please enter both email and password');
      return;
    }

    if (getTurnstileSiteKey() && !turnstileToken) {
      if (!turnstileActive) setTurnstileActive(true);
      setFormError('Please complete the security verification.');
      return;
    }

    const loggedInUser = await login(formData.email.trim(), formData.password, turnstileToken);
    if (loggedInUser) {
      navigate(from, { replace: true });
    } else {
      setTurnstileToken('');
      setTurnstileResetKey((prev) => prev + 1);
    }
  };

  return (
    <div
      className={`min-h-screen flex flex-col justify-between font-sans transition-colors duration-200 select-none ${
        darkMode ? 'bg-[#0d0e12] text-zinc-100' : 'bg-[#f6f5f2] text-zinc-900'
      }`}
    >
      {/* Top Navigation */}
      <header className="w-full max-w-5xl mx-auto px-6 py-6 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group cursor-pointer">
          <img
            src="/logos/logo.png"
            alt="Foto Booth Logo"
            className={`h-9 w-auto max-w-[150px] object-contain transition-all ${
              darkMode ? 'invert drop-shadow-[0_0_8px_rgba(255,255,255,0.2)]' : ''
            }`}
          />
        </Link>

        <div className="flex items-center gap-3">
          <Link
            to="/"
            className={`text-xs font-semibold px-3 py-1.5 rounded-xl border transition-all ${
              darkMode
                ? 'border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700'
                : 'border-stone-200 text-zinc-600 hover:text-black hover:border-stone-300 bg-white'
            }`}
          >
            ← Public Booth
          </Link>

          <button
            onClick={toggleDarkMode}
            aria-label="Toggle theme"
            className={`p-2 rounded-xl border transition-colors cursor-pointer ${
              darkMode
                ? 'bg-zinc-900 border-zinc-800 text-sky-400 hover:bg-zinc-800'
                : 'bg-white border-stone-200 text-zinc-700 hover:bg-stone-50 shadow-xs'
            }`}
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Form Container */}
      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className={`w-full max-w-md rounded-2xl border p-7 sm:p-8 shadow-xs ${
            darkMode
              ? 'bg-[#16171d] border-zinc-800 text-zinc-100'
              : 'bg-white border-stone-200/80 text-zinc-900'
          }`}
        >
          <h1 className="text-2xl font-bold tracking-tight mb-1">
            Admin Login
          </h1>
          <p
            className={`text-xs mb-6 ${
              darkMode ? 'text-zinc-400' : 'text-zinc-500'
            }`}
          >
            Sign in to access your photobooth creative studio.
          </p>

          {/* Form Error Banner */}
          {formError && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-5 p-3 rounded-xl bg-red-500/10 border border-red-500/20 flex items-start gap-2.5 text-red-500 text-xs font-medium"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label
                htmlFor="login-email"
                className={`block text-xs font-bold tracking-wide uppercase mb-1.5 ${
                  darkMode ? 'text-zinc-300' : 'text-zinc-700'
                }`}
              >
                Email Address
              </label>
              <div className="relative">
                <Mail
                  className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${
                    darkMode ? 'text-zinc-500' : 'text-zinc-400'
                  }`}
                />
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  required
                  placeholder="admin@fotobooth.com"
                  value={formData.email}
                  onChange={handleChange}
                  className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-sm border font-medium transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/30 ${
                    darkMode
                      ? 'bg-zinc-900 border-zinc-800 text-white placeholder-zinc-500 focus:border-zinc-700'
                      : 'bg-stone-50 border-stone-200 text-zinc-900 placeholder-zinc-400 focus:bg-white focus:border-blue-500/50'
                  }`}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="login-password"
                className={`block text-xs font-bold tracking-wide uppercase mb-1.5 ${
                  darkMode ? 'text-zinc-300' : 'text-zinc-700'
                }`}
              >
                Password
              </label>
              <div className="relative">
                <Lock
                  className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${
                    darkMode ? 'text-zinc-500' : 'text-zinc-400'
                  }`}
                />
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  className={`w-full pl-10 pr-11 py-2.5 rounded-xl text-sm border font-medium transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/30 ${
                    darkMode
                      ? 'bg-zinc-900 border-zinc-800 text-white placeholder-zinc-500 focus:border-zinc-700'
                      : 'bg-stone-50 border-stone-200 text-zinc-900 placeholder-zinc-400 focus:bg-white focus:border-blue-500/50'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-blue-500 transition-colors p-1"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Cloudflare Turnstile (activates only after user input or submit) */}
            {turnstileActive && (
              <TurnstileWidget
                darkMode={darkMode}
                resetKey={turnstileResetKey}
                onVerify={(token) => {
                  setTurnstileToken(token);
                  if (formError) setFormError('');
                }}
                onExpire={() => setTurnstileToken('')}
                onError={() => {
                  setTurnstileToken('');
                  setFormError('Security verification failed to load. Please refresh and try again.');
                }}
              />
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3 px-4 rounded-xl font-bold text-sm tracking-wide bg-gradient-to-r from-sky-400 to-blue-600 hover:from-sky-500 hover:to-blue-700 active:scale-[0.99] text-white shadow-xs shadow-blue-500/25 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Setup / Secret Registration Guidance */}
          <div className="mt-6 pt-5 border-t border-stone-100 dark:border-zinc-800 text-center space-y-1.5">
            <p
              className={`text-xs ${
                darkMode ? 'text-zinc-400' : 'text-zinc-500'
              }`}
            >
              Need an administrator account?
            </p>
            <Link
              to="/admin/secret-register"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-500 hover:text-blue-600"
            >
              <span>Register Admin</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </motion.div>
      </main>

      {/* Footer Info */}
      <footer className="w-full max-w-5xl mx-auto px-6 py-4 text-center">
        <p
          className={`text-xs ${
            darkMode ? 'text-zinc-600' : 'text-zinc-400'
          }`}
        >
          Foto Booth Studio Management Portal
        </p>
      </footer>
    </div>
  );
}
