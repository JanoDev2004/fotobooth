import React, { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import AnalyticsTracker from './components/AnalyticsTracker';
import HomePage from './pages/HomePage';
import ChooseLayoutPage from './pages/ChooseLayoutPage';
import BoothPage from './pages/BoothPage';
import AnnouncementsPage from './pages/AnnouncementsPage';
import RecommendationsPage from './pages/RecommendationsPage';
import ContactPage from './pages/ContactPage';
import PrivacyPage from './pages/PrivacyPage';
import TermsPage from './pages/TermsPage';
import AdminSignup from './pages/AdminSignup';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import ProtectedRoute from './components/ProtectedRoute';
import { usePhotoboothStore } from './stores/usePhotoboothStore';
import { useAuthStore } from './stores/useAuthStore';
import { Toaster } from 'react-hot-toast';

/**
 * Determines whether the floating public navbar should be hidden based on the active page route.
 * Hides the navbar on dedicated full-screen flows: /choose-layout, /booth, /camera, and /admin.
 *
 * @param {string} pathname - current window or React Router location.pathname
 * @returns {boolean} - true if the navbar should be hidden
 */
export function shouldHideNavbar(pathname) {
  const hiddenRoutes = [
    '/choose-layout',
    '/layout',
    '/booth',
    '/camera',
    '/admin'
  ];

  return hiddenRoutes.some(
    (route) => pathname === route || pathname.startsWith(route + '/') || pathname.startsWith(route)
  );
}

export default function App() {
  const { checkAuth, isAdmin } = useAuthStore();
  const { darkMode } = usePhotoboothStore();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Re-verify admin session silently on window focus & every 5 minutes without unmounting the dashboard
  useEffect(() => {
    if (!isAdmin) return;
    const handleFocus = () => checkAuth({ silent: true });
    window.addEventListener('focus', handleFocus);
    const interval = setInterval(() => checkAuth({ silent: true }), 5 * 60 * 1000);
    return () => {
      window.removeEventListener('focus', handleFocus);
      clearInterval(interval);
    };
  }, [isAdmin, checkAuth]);

  // Determine whether to hide the floating navbar for the current page
  const hideNavbar = shouldHideNavbar(location.pathname);

  return (
    <div
      className={`min-h-screen flex flex-col font-sans selection:bg-blue-500 selection:text-white relative transition-colors duration-300 ${
        darkMode
          ? 'bg-[#090a0f] text-zinc-100'
          : 'bg-[#f4f5f7] text-zinc-900'
      }`}
    >
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: darkMode ? '#18181b' : '#ffffff',
            color: darkMode ? '#f4f4f5' : '#18181b',
            border: darkMode ? '1px solid #27272a' : '1px solid #e4e4e7',
            borderRadius: '12px',
            fontSize: '13px',
            fontWeight: 500,
          },
          success: {
            iconTheme: {
              primary: '#2563eb',
              secondary: '#ffffff',
            },
          },
        }}
      />

      {/* Track page opens, exits & everyday unique users */}
      <AnalyticsTracker />

      {/* Render Floating Rounded Navbar only on public pages where it is NOT hidden */}
      {!hideNavbar && (
        <Navbar
          onStart={() => navigate('/choose-layout')}
        />
      )}

      {/* Main Pages Flow */}
      <main className="flex-1 flex flex-col">
        <Routes>
          {/* Public Landing Page */}
          <Route path="/" element={<HomePage />} />

          {/* Dedicated Photobooth Flow Pages */}
          <Route path="/choose-layout" element={<ChooseLayoutPage />} />
          <Route path="/layout" element={<Navigate to="/choose-layout" replace />} />

          <Route path="/booth" element={<BoothPage />} />
          <Route path="/camera" element={<Navigate to="/booth" replace />} />

          {/* Public Announcements & Website Recommendations / Feedback Pages */}
          <Route path="/announcements" element={<AnnouncementsPage />} />
          <Route path="/recommendations" element={<RecommendationsPage />} />
          <Route path="/feedback" element={<Navigate to="/recommendations" replace />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/contacts" element={<Navigate to="/contact" replace />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />

          {/* Admin Authentication & Secured Entry URLs */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/signup" element={<AdminSignup />} />
          <Route path="/admin/secret-register" element={<AdminSignup />} />
          <Route path="/admin/setup-portal-x9k2" element={<AdminSignup />} />

          {/* Protected Admin Management Portal */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/dashboard/analytics"
            element={
              <ProtectedRoute>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/dashboard/announcements"
            element={
              <ProtectedRoute>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/dashboard/hero-gallery"
            element={
              <ProtectedRoute>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/dashboard/feedback"
            element={
              <ProtectedRoute>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="/admin/*" element={<Navigate to="/admin/dashboard" replace />} />

          {/* Fallback to Home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
