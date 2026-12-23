import React, { useEffect, useMemo } from 'react';
import { Bar, Doughnut } from 'react-chartjs-2';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { getCartesianChartOptions, getDoughnutChartOptions } from '../../utils/chartSetup';
import { useSiteAnalyticsStore, buildAnalyticsSummary } from '../../stores/useSiteAnalyticsStore';
import { useAnnouncementsStore } from '../../stores/useAnnouncementsStore';
import { useFeedbackStore } from '../../stores/useFeedbackStore';
import { useHeroSlideStore } from '../../stores/useHeroSlideStore';
import WelcomeBanner from './WelcomeBanner';

/**
 * Animated mini bar graph driven by real module metrics (replaces static icons in KPI cards).
 */
function AnimatedMiniBars({ values = [], highlighted = false, accentColor = '#3b82f6' }) {
  const safeValues = values.length > 0 ? values : [1, 2, 1, 3, 2];
  const max = Math.max(1, ...safeValues);

  return (
    <div className="flex items-end gap-1 h-9 px-1" aria-hidden="true">
      {safeValues.map((val, idx) => {
        const pct = Math.max(18, Math.round((val / max) * 100));
        return (
          <motion.span
            key={idx}
            initial={{ height: '12%', opacity: 0.35 }}
            animate={{ height: `${pct}%`, opacity: 1 }}
            transition={{
              duration: 0.55,
              delay: idx * 0.06,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="w-1.5 rounded-full"
            style={{
              backgroundColor: highlighted
                ? idx === safeValues.length - 1
                  ? '#ffffff'
                  : 'rgba(255, 255, 255, 0.55)'
                : accentColor,
              opacity: highlighted ? undefined : 0.4 + (idx / Math.max(1, safeValues.length - 1)) * 0.6,
            }}
          />
        );
      })}
    </div>
  );
}

/**
 * Admin Overview displaying the main Daily Users graph on the left,
 * a 2x2 KPI stats grid on the right (with Users Today highlighted),
 * and detailed module breakdown charts below.
 */
export default function AdminOverviewView({ user, darkMode, onNavigateTab }) {
  const { dailyVisitors, pageEvents, serverSummary, fetchSummary } = useSiteAnalyticsStore();
  const { announcements, fetchAnnouncements } = useAnnouncementsStore();
  const { feedbackItems, fetchFeedback } = useFeedbackStore();
  const { adminSlides, fetchAdminHeroSlides } = useHeroSlideStore();

  useEffect(() => {
    fetchSummary(7);
    fetchAnnouncements({ admin: true });
    fetchFeedback();
    fetchAdminHeroSlides().catch(() => {});
  }, [fetchSummary, fetchAnnouncements, fetchFeedback, fetchAdminHeroSlides]);

  const localSummary = useMemo(
    () => buildAnalyticsSummary(dailyVisitors, pageEvents, 7),
    [dailyVisitors, pageEvents]
  );
  const analyticsSummary = serverSummary || localSummary;

  const cartesianOptions = useMemo(() => getCartesianChartOptions(darkMode), [darkMode]);
  const doughnutOptions = useMemo(() => getDoughnutChartOptions(darkMode), [darkMode]);

  const cardClass = darkMode
    ? 'bg-[#16171d] border-zinc-800 text-zinc-100'
    : 'bg-white border-stone-200/80 text-zinc-900 shadow-xs';

  // 1. Everyday Users + Page Opens Rounded Bar Chart
  const dailyUsersChartData = useMemo(
    () => ({
      labels: analyticsSummary.dailySeries.map((d) => d.label),
      datasets: [
        {
          label: 'Unique Users',
          data: analyticsSummary.dailySeries.map((d) => d.uniqueUsers),
          backgroundColor: '#2563eb',
          hoverBackgroundColor: '#1d4ed8',
          borderRadius: 10,
          borderSkipped: false,
          barPercentage: 0.72,
          categoryPercentage: 0.72,
        },
        {
          label: 'Page Opens',
          data: analyticsSummary.dailySeries.map((d) => d.opens),
          backgroundColor: 'rgba(56, 189, 248, 0.35)',
          hoverBackgroundColor: 'rgba(56, 189, 248, 0.55)',
          borderRadius: 10,
          borderSkipped: false,
          barPercentage: 0.72,
          categoryPercentage: 0.72,
        },
      ],
    }),
    [analyticsSummary]
  );

  // 2. Most Opened vs Most Left Pages Bar Chart
  const topPagesSlice = analyticsSummary.pageBreakdown.slice(0, 6);
  const pageFlowChartData = useMemo(
    () => ({
      labels: topPagesSlice.length > 0 ? topPagesSlice.map((p) => p.path) : ['/'],
      datasets: [
        {
          label: 'Opens',
          data: topPagesSlice.length > 0 ? topPagesSlice.map((p) => p.opens) : [0],
          backgroundColor: '#38bdf8',
          borderRadius: 6,
        },
        {
          label: 'Exits (Left)',
          data: topPagesSlice.length > 0 ? topPagesSlice.map((p) => p.leaves) : [0],
          backgroundColor: '#2563eb',
          borderRadius: 6,
        },
      ],
    }),
    [topPagesSlice]
  );

  // 3. Announcements by Tag Doughnut Chart
  const announcementStats = useMemo(() => {
    const tags = ['New Drop', 'Update', 'Upcoming', 'Event', 'Maintenance'];
    const tagCounts = tags.map((tag) => announcements.filter((a) => (a.tag || 'Update') === tag).length);
    const liveCount = announcements.filter((a) => a.isPublished).length;
    return { tags, tagCounts, liveCount };
  }, [announcements]);

  const announcementsChartData = useMemo(
    () => ({
      labels: announcementStats.tags,
      datasets: [
        {
          data: announcementStats.tagCounts,
          backgroundColor: ['#2563eb', '#38bdf8', '#0284c7', '#6366f1', '#0ea5e9'],
          borderWidth: 0,
        },
      ],
    }),
    [announcementStats]
  );

  // 4. Feedback & Recommendations Breakdown
  const feedbackStats = useMemo(() => {
    let unread = 0;
    let read = 0;
    let recommendationsCount = 0;
    let ratingsCount = 0;
    let ratingSum = 0;
    for (const f of feedbackItems) {
      if (f.downloadType === 'recommendation') {
        recommendationsCount += 1;
      } else {
        ratingsCount += 1;
        ratingSum += Number(f.rating) || 5;
      }
      if (f.status === 'read' || f.status === 'reviewed' || f.status === 'planned' || f.status === 'resolved') {
        read += 1;
      } else {
        unread += 1;
      }
    }
    const avgRating = ratingsCount > 0 ? (ratingSum / ratingsCount).toFixed(1) : '—';
    return {
      statusCounts: [unread, read, recommendationsCount],
      avgRating,
      unread,
      recommendationsCount,
      ratingsCount,
    };
  }, [feedbackItems]);

  const feedbackChartData = useMemo(
    () => ({
      labels: ['Unread', 'Read', 'Ideas'],
      datasets: [
        {
          label: 'Entries',
          data: feedbackStats.statusCounts,
          backgroundColor: ['#f59e0b', '#10b981', '#6366f1'],
          borderRadius: 8,
        },
      ],
    }),
    [feedbackStats]
  );

  // 5. Hero Gallery Breakdown (Featured vs Library Only)
  const heroStats = useMemo(() => {
    const featured = adminSlides.filter((s) => Boolean(s.showOnHero)).length;
    const libraryOnly = Math.max(0, adminSlides.length - featured);
    return { total: adminSlides.length, featured, libraryOnly };
  }, [adminSlides]);

  const heroChartData = useMemo(
    () => ({
      labels: ['On Hero', 'Library Only'],
      datasets: [
        {
          label: 'Strips',
          data: [heroStats.featured, heroStats.libraryOnly],
          backgroundColor: ['#4f46e5', '#64748b'],
          borderRadius: 12,
          borderSkipped: false,
          barThickness: 28,
        },
      ],
    }),
    [heroStats]
  );

  const horizontalBarOptions = useMemo(
    () => ({
      ...cartesianOptions,
      indexAxis: 'y',
      plugins: {
        ...cartesianOptions.plugins,
        legend: { display: false },
      },
    }),
    [cartesianOptions]
  );

  const welcomeStats = useMemo(
    () => ({
      todayUsers: analyticsSummary.todayUsers,
      unreadFeedback: feedbackStats.unread,
      recommendationsCount: feedbackStats.recommendationsCount,
      heroSlidesCount: heroStats.total,
    }),
    [analyticsSummary.todayUsers, feedbackStats.unread, feedbackStats.recommendationsCount, heroStats.total]
  );

  const usersSparkValues = useMemo(
    () => analyticsSummary.dailySeries.map((d) => d.uniqueUsers),
    [analyticsSummary.dailySeries]
  );

  const actionCircleClass = darkMode
    ? 'bg-zinc-800/90 text-zinc-200 group-hover:bg-zinc-700'
    : 'bg-zinc-100 text-zinc-700 group-hover:bg-zinc-200';

  return (
    <div className="space-y-5">
      <WelcomeBanner user={user} darkMode={darkMode} stats={welcomeStats} />

      {/* Top Hero Row: Main Graph on Left + 2x2 Stats Grid on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* LEFT: Main Graph (Daily Users Trend) */}
        <div className={`lg:col-span-7 p-5 sm:p-6 rounded-3xl border flex flex-col justify-between gap-4 ${cardClass}`}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-baseline gap-2.5 flex-wrap">
                <h3 className="text-base sm:text-lg font-extrabold tracking-tight">
                  Daily Users Trend
                </h3>
                <span className="text-xs text-zinc-400 font-medium">Last 7 days</span>
              </div>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                Everyday unique visitors &amp; total page opens
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigateTab('analytics')}
              title="View full analytics"
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                darkMode
                  ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-100'
                  : 'bg-zinc-900 hover:bg-zinc-800 text-white'
              }`}
            >
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>

          <div className="h-64 sm:h-72 w-full">
            <Bar data={dailyUsersChartData} options={cartesianOptions} />
          </div>
        </div>

        {/* RIGHT: 2x2 KPI Stats Grid (Users Today highlighted + animated mini graphs) */}
        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Primary Highlighted Stat: Users Today */}
          <button
            type="button"
            onClick={() => onNavigateTab('analytics')}
            className="p-5 rounded-3xl text-left transition-all hover:-translate-y-0.5 cursor-pointer group flex flex-col justify-between gap-4 bg-gradient-to-br from-sky-500 via-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/25"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-white/90">Users Today</span>
              <span className="w-8 h-8 rounded-full bg-white text-blue-600 flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </div>

            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-3xl font-black tracking-tight leading-none">
                  {analyticsSummary.todayUsers}
                </p>
                <p className="text-[11px] text-white/80 mt-2 font-medium truncate max-w-[130px]">
                  Top: {analyticsSummary.topOpenedPages[0]?.path || '/'}
                </p>
              </div>
              <AnimatedMiniBars values={usersSparkValues} highlighted />
            </div>
          </button>

          {/* Stat 2: Announcements */}
          <button
            type="button"
            onClick={() => onNavigateTab('announcements')}
            className={`p-5 rounded-3xl border text-left transition-all hover:-translate-y-0.5 cursor-pointer group flex flex-col justify-between gap-4 ${cardClass}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-zinc-400">Announcements</span>
              <span className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${actionCircleClass}`}>
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </div>

            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-3xl font-black tracking-tight leading-none">
                  {announcements.length}
                </p>
                <p className="text-[11px] text-sky-500 mt-2 font-semibold">
                  {announcementStats.liveCount} published live
                </p>
              </div>
              <AnimatedMiniBars values={announcementStats.tagCounts} accentColor="#38bdf8" />
            </div>
          </button>

          {/* Stat 3: Hero Gallery */}
          <button
            type="button"
            onClick={() => onNavigateTab('hero-slides')}
            className={`p-5 rounded-3xl border text-left transition-all hover:-translate-y-0.5 cursor-pointer group flex flex-col justify-between gap-4 ${cardClass}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-zinc-400">Hero Gallery</span>
              <span className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${actionCircleClass}`}>
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </div>

            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-3xl font-black tracking-tight leading-none">
                  {heroStats.total}
                </p>
                <p className="text-[11px] text-indigo-400 mt-2 font-semibold">
                  {heroStats.featured} featured on hero
                </p>
              </div>
              <AnimatedMiniBars
                values={[heroStats.featured, heroStats.libraryOnly, heroStats.total]}
                accentColor="#6366f1"
              />
            </div>
          </button>

          {/* Stat 4: Feedback & Ideas */}
          <button
            type="button"
            onClick={() => onNavigateTab('feedback')}
            className={`p-5 rounded-3xl border text-left transition-all hover:-translate-y-0.5 cursor-pointer group flex flex-col justify-between gap-4 ${cardClass}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-zinc-400">Feedback &amp; Ideas</span>
              <span className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${actionCircleClass}`}>
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </div>

            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-3xl font-black tracking-tight leading-none">
                  {feedbackItems.length}
                </p>
                <p className="text-[11px] text-emerald-500 mt-2 font-semibold">
                  {feedbackStats.recommendationsCount} ideas · ★ {feedbackStats.avgRating}
                </p>
              </div>
              <AnimatedMiniBars values={feedbackStats.statusCounts} accentColor="#10b981" />
            </div>
          </button>
        </div>
      </div>

      {/* Bottom Secondary Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Most Opened vs Most Left Pages Bar Chart */}
        <div className={`lg:col-span-6 p-5 sm:p-6 rounded-3xl border flex flex-col justify-between gap-4 ${cardClass}`}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-baseline gap-2.5 flex-wrap">
                <h3 className="text-base sm:text-lg font-extrabold tracking-tight">
                  Page Activity
                </h3>
                <span className="text-xs text-zinc-400 font-medium">Opened vs Left</span>
              </div>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                Most opened &amp; most exited routes
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('analytics')}
              title="View full page analytics"
              aria-label="View full page analytics"
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 ${actionCircleClass}`}
            >
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
          <div className="h-60">
            <Bar data={pageFlowChartData} options={cartesianOptions} />
          </div>
        </div>

        {/* Feedback & Recommendations Bar Chart */}
        <div className={`lg:col-span-6 p-5 sm:p-6 rounded-3xl border flex flex-col justify-between gap-4 ${cardClass}`}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-baseline gap-2.5 flex-wrap">
                <h3 className="text-base sm:text-lg font-extrabold tracking-tight">
                  Feedback &amp; Ideas
                </h3>
                <span className="text-xs text-zinc-400 font-medium">Status &amp; Recommendations</span>
              </div>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                Ratings &amp; user recommendations
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('feedback')}
              title="Review feedback & recommendations"
              aria-label="Review feedback & recommendations"
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 ${actionCircleClass}`}
            >
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
          <div className="h-60">
            <Bar data={feedbackChartData} options={cartesianOptions} />
          </div>
        </div>

        {/* Announcements by Category Doughnut Chart */}
        <div className={`lg:col-span-6 p-5 sm:p-6 rounded-3xl border flex flex-col justify-between gap-4 ${cardClass}`}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-baseline gap-2.5 flex-wrap">
                <h3 className="text-base sm:text-lg font-extrabold tracking-tight">
                  Announcements Breakdown
                </h3>
                <span className="text-xs text-zinc-400 font-medium">By category</span>
              </div>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                Posts grouped by category tag
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('announcements')}
              title="Manage announcements"
              aria-label="Manage announcements"
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 ${actionCircleClass}`}
            >
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
          <div className="h-60">
            <Doughnut data={announcementsChartData} options={doughnutOptions} />
          </div>
        </div>

        {/* Hero Gallery Doughnut Chart */}
        <div className={`lg:col-span-6 p-5 sm:p-6 rounded-3xl border flex flex-col justify-between gap-4 ${cardClass}`}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-baseline gap-2.5 flex-wrap">
                <h3 className="text-base sm:text-lg font-extrabold tracking-tight">
                  Hero Gallery
                </h3>
                <span className="text-xs text-zinc-400 font-medium">Visibility</span>
              </div>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                Featured on hero vs library strips
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('hero-slides')}
              title="Manage hero gallery"
              aria-label="Manage hero gallery"
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 ${actionCircleClass}`}
            >
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
          <div className="h-60">
            <Bar data={heroChartData} options={horizontalBarOptions} />
          </div>
        </div>
      </div>
    </div>
  );
}
