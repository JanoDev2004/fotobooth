import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '../stores/useAuthStore';
import { usePhotoboothStore } from '../stores/usePhotoboothStore';

import AdminSidebar from '../components/admin/AdminSidebar';
import AdminHeader from '../components/admin/AdminHeader';
import AdminOverviewView from '../components/admin/AdminOverviewView';
import AdminAnalyticsView from '../components/admin/AdminAnalyticsView';
import AdminAnnouncementsManager from '../components/admin/AdminAnnouncementsManager';
import AdminHeroSlidesView from '../components/admin/AdminHeroSlidesView';
import AdminFeedbackView from '../components/admin/AdminFeedbackView';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuthStore();
  const { darkMode, toggleDarkMode } = usePhotoboothStore();

  const [activeNav, setActiveNav] = useState(() => {
    if (typeof window !== 'undefined') {
      const p = window.location.pathname;
      if (p.includes('/analytics')) return 'analytics';
      if (p.includes('/announcements')) return 'announcements';
      if (p.includes('/hero-gallery')) return 'hero-slides';
      if (p.includes('/feedback')) return 'feedback';
    }
    return 'overview';
  });

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const p = location.pathname;
    if (p.includes('/analytics')) {
      setActiveNav('analytics');
    } else if (p.includes('/announcements')) {
      setActiveNav('announcements');
    } else if (p.includes('/hero-gallery')) {
      setActiveNav('hero-slides');
    } else if (p.includes('/feedback')) {
      setActiveNav('feedback');
    } else if (p === '/admin/dashboard') {
      setActiveNav('overview');
    }
  }, [location.pathname]);

  const handleSelectNav = (navId) => {
    setActiveNav(navId);
    if (navId === 'analytics') {
      navigate('/admin/dashboard/analytics');
    } else if (navId === 'announcements') {
      navigate('/admin/dashboard/announcements');
    } else if (navId === 'hero-slides') {
      navigate('/admin/dashboard/hero-gallery');
    } else if (navId === 'feedback') {
      navigate('/admin/dashboard/feedback');
    } else if (location.pathname !== '/admin/dashboard') {
      navigate('/admin/dashboard');
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  return (
    <div
      className={`h-screen w-screen overflow-hidden flex flex-row font-sans transition-colors duration-200 select-none ${
        darkMode ? 'bg-[#0d0e12] text-zinc-100' : 'bg-[#f6f5f2] text-zinc-900'
      }`}
    >
      <AdminSidebar
        activeNav={activeNav}
        onSelectNav={handleSelectNav}
        darkMode={darkMode}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      <div className="flex-1 h-screen flex flex-col min-w-0 pr-3 py-3 pl-3 overflow-hidden">
        <div className="shrink-0 mb-3">
          <AdminHeader
            activeNav={activeNav}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onCreateNew={() => handleSelectNav('announcements')}
            onNavigateTab={handleSelectNav}
            darkMode={darkMode}
            toggleDarkMode={toggleDarkMode}
            user={user}
            onLogout={handleLogout}
            onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          />
        </div>

        <main
          className="flex-1 overflow-y-auto space-y-6 pr-1 pb-4"
          style={{
            WebkitOverflowScrolling: 'touch',
            overscrollBehavior: 'contain'
          }}
        >
          <AnimatePresence mode="wait">
            {activeNav === 'overview' && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.15 }}
              >
                <AdminOverviewView
                  user={user}
                  darkMode={darkMode}
                  onNavigateTab={handleSelectNav}
                />
              </motion.div>
            )}

            {activeNav === 'analytics' && (
              <motion.div
                key="analytics"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.15 }}
              >
                <AdminAnalyticsView darkMode={darkMode} />
              </motion.div>
            )}

            {activeNav === 'announcements' && (
              <motion.div
                key="announcements"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.15 }}
              >
                <AdminAnnouncementsManager darkMode={darkMode} />
              </motion.div>
            )}

            {activeNav === 'hero-slides' && (
              <motion.div
                key="hero-slides"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.15 }}
              >
                <AdminHeroSlidesView darkMode={darkMode} />
              </motion.div>
            )}

            {activeNav === 'feedback' && (
              <motion.div
                key="feedback"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.15 }}
              >
                <AdminFeedbackView darkMode={darkMode} />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
