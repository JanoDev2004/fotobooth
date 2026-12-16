import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Lock,
  Mail,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  Sun,
  Moon,
  AlertCircle
} from 'lucide-react';
import { useAuthStore } from '../stores/useAuthStore';
import { usePhotoboothStore } from '../stores/usePhotoboothStore';
import toast from 'react-hot-toast';

export default function AdminSignup() {
  const navigate = useNavigate();
  const { user, isAdmin, signup, loading } = useAuthStore();
  const { darkMode, toggleDarkMode } = usePhotoboothStore();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    gender: 'Male',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formError, setFormError] = useState('');

  // If already logged in as admin, redirect to admin dashboard
  useEffect(() => {
    if (user && isAdmin) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [user, isAdmin, navigate]);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
    if (formError) setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!formData.fullName.trim()) {
      setFormError('Please enter your full name');
      return;
    }
    if (!formData.email.trim()) {
      setFormError('Please enter a valid email address');
      return;
    }
    if (formData.password.length < 6) {
      setFormError('Password must be at least 6 characters long');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setFormError('Passwords do not match');
      return;
    }

    try {
      const createdUser = await signup({
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        password: formData.password,
        confirmPassword: formData.confirmPassword,
        gender: formData.gender,
      });

      if (createdUser) {
        toast.success('Admin account created! Redirecting to dashboard...');
        navigate('/admin/dashboard');
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || 'Signup failed';
      setFormError(errMsg);
    }
  };

  return (
    <div
      className={`min-h-screen flex flex-col justify-between font-sans transition-colors duration-200 select-none ${
        darkMode ? 'bg-[#0d0e12] text-zinc-100' : 'bg-[#f6f5f2] text-zinc-900'
      }`}
    >
      {/* Top Bar with Brand & Dark Mode Toggle */}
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
            Register Admin
          </h1>
          <p
            className={`text-xs mb-6 ${
              darkMode ? 'text-zinc-400' : 'text-zinc-500'
            }`}
          >
            Create an administrator profile to manage your photobooth application.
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
            {/* Full Name */}
            <div>
              <label
                htmlFor="fullName"
                className={`block text-xs font-bold tracking-wide uppercase mb-1.5 ${
                  darkMode ? 'text-zinc-300' : 'text-zinc-700'
                }`}
              >
                Full Name
              </label>
              <div className="relative">
                <User
                  className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${
                    darkMode ? 'text-zinc-500' : 'text-zinc-400'
                  }`}
                />
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  required
                  placeholder="e.g. Alex Carter"
                  value={formData.fullName}
                  onChange={handleChange}
                  className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-sm border font-medium transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/30 ${
                    darkMode
                      ? 'bg-zinc-900 border-zinc-800 text-white placeholder-zinc-500 focus:border-zinc-700'
                      : 'bg-stone-50 border-stone-200 text-zinc-900 placeholder-zinc-400 focus:bg-white focus:border-blue-500/50'
                  }`}
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="email"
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
                  id="email"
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

            {/* Gender Selection */}
            <div>
              <label
                htmlFor="gender"
                className={`block text-xs font-bold tracking-wide uppercase mb-1.5 ${
                  darkMode ? 'text-zinc-300' : 'text-zinc-700'
                }`}
              >
                Gender
              </label>
              <select
                id="gender"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className={`w-full px-4 py-2.5 rounded-xl text-sm border font-medium transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/30 cursor-pointer ${
                  darkMode
                    ? 'bg-zinc-900 border-zinc-800 text-white'
                    : 'bg-stone-50 border-stone-200 text-zinc-900 focus:bg-white'
                }`}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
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
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="•••••••• (min 6 chars)"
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

            {/* Confirm Password */}
            <div>
              <label
                htmlFor="confirmPassword"
                className={`block text-xs font-bold tracking-wide uppercase mb-1.5 ${
                  darkMode ? 'text-zinc-300' : 'text-zinc-700'
                }`}
              >
                Confirm Password
              </label>
              <div className="relative">
                <Lock
                  className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${
                    darkMode ? 'text-zinc-500' : 'text-zinc-400'
                  }`}
                />
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  placeholder="Repeat password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className={`w-full pl-10 pr-11 py-2.5 rounded-xl text-sm border font-medium transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/30 ${
                    darkMode
                      ? 'bg-zinc-900 border-zinc-800 text-white placeholder-zinc-500 focus:border-zinc-700'
                      : 'bg-stone-50 border-stone-200 text-zinc-900 placeholder-zinc-400 focus:bg-white focus:border-blue-500/50'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-blue-500 transition-colors p-1"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3 px-4 rounded-xl font-bold text-sm tracking-wide bg-gradient-to-r from-sky-400 to-blue-600 hover:from-sky-500 hover:to-blue-700 active:scale-[0.99] text-white shadow-xs shadow-blue-500/25 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>Create Admin Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Footer Navigation */}
          <div className="mt-6 pt-5 border-t border-stone-100 dark:border-zinc-800 text-center">
            <p
              className={`text-xs ${
                darkMode ? 'text-zinc-400' : 'text-zinc-500'
              }`}
            >
              Already registered?{' '}
              <Link
                to="/admin/login"
                className="font-bold text-blue-500 hover:text-blue-600 ml-1"
              >
                Sign In here
              </Link>
            </p>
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
