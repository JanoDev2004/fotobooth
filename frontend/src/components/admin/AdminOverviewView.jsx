import React, { useEffect, useMemo } from 'react';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { Users, Megaphone, MessageSquareHeart, ArrowRight } from 'lucide-react';
import { getCartesianChartOptions, getDoughnutChartOptions } from '../../utils/chartSetup';
import { useSiteAnalyticsStore, buildAnalyticsSummary } from '../../stores/useSiteAnalyticsStore';
import { useAnnouncementsStore } from '../../stores/useAnnouncementsStore';
import { useFeedbackStore } from '../../stores/useFeedbackStore';
import WelcomeBanner from './WelcomeBanner';

/**
 * Admin Overview displaying interactive Chart.js analytics across all 3 core modules:
 * Users Analytics (daily users + opened/left pages), Announcements, and Feedback.
 */
export default function AdminOverviewView({ user, darkMode, onNavigateTab }) {
  const { dailyVisitors, pageEvents, serverSummary, fetchSummary } = useSiteAnalyticsStore();
  const { announcements, fetchAnnouncements } = useAnnouncementsStore();
  const { feedbackItems, fetchFeedback } = useFeedbackStore();

  useEffect(() => {
    fetchSummary(7);
    fetchAnnouncements({ admin: true });
    fetchFeedback();
  }, [fetchSummary, fetchAnnouncements, fetchFeedback]);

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

  // 1. Everyday Users + Page Opens Line Chart
  const dailyUsersChartData = useMemo(
    () => ({
      labels: analyticsSummary.dailySeries.map((d) => d.label),
      datasets: [
        {
          label: 'Unique Users',
          data: analyticsSummary.dailySeries.map((d) => d.uniqueUsers),
          borderColor: '#2563eb',
          backgroundColor: 'rgba(56, 189, 248, 0.22)',
          fill: true,
          tension: 0.35,
          pointRadius: 3.5,
          pointBackgroundColor: '#38bdf8'
        },
        {
          label: 'Page Opens',
          data: analyticsSummary.dailySeries.map((d) => d.opens),
          borderColor: '#38bdf8',
          backgroundColor: 'rgba(37, 99, 235, 0.08)',
          fill: false,
          tension: 0.35,
          borderDash: [4, 4],
          pointRadius: 3
        }
      ]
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
          borderRadius: 6
        },
        {
          label: 'Exits (Left)',
          data: topPagesSlice.length > 0 ? topPagesSlice.map((p) => p.leaves) : [0],
          backgroundColor: '#2563eb',
          borderRadius: 6
        }
      ]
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
          borderWidth: 0
        }
      ]
    }),
    [announcementStats]
  );

  // 4. Feedback Status Breakdown Bar Chart (Unread vs Read)
  const feedbackStats = useMemo(() => {
    let unread = 0;
    let read = 0;
    for (const f of feedbackItems) {
      if (f.status === 'read' || f.status === 'reviewed' || f.status === 'planned' || f.status === 'resolved') {
        read += 1;
      } else {
        unread += 1;
      }
    }
    const avgRating =
      feedbackItems.length > 0
        ? (feedbackItems.reduce((sum, f) => sum + (Number(f.rating) || 5), 0) / feedbackItems.length).toFixed(1)
        : '—';
    return { statusCounts: [unread, read], avgRating };
  }, [feedbackItems]);

  const feedbackChartData = useMemo(
    () => ({
      labels: ['Unread', 'Read'],
      datasets: [
        {
          label: 'Feedback Items',
          data: feedbackStats.statusCounts,
          backgroundColor: ['#f59e0b', '#10b981'],
          borderRadius: 8
        }
      ]
    }),
    [feedbackStats]
  );

  return (
    <div className="space-y-6">
      <WelcomeBanner user={user} darkMode={darkMode} />

      {/* 3 Core Summary KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => onNavigateTab('analytics')}
          className={`p-5 rounded-2xl border text-left transition-all hover:-translate-y-0.5 cursor-pointer group ${cardClass}`}
        >
          <div className="flex items-center justify-between text-xs font-bold text-blue-500 mb-2">
            <span>Users Today</span>
            <Users className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black">{analyticsSummary.todayUsers}</p>
          <p className="text-[11px] text-zinc-400 mt-1 flex items-center justify-between">
            <span>Top page: {analyticsSummary.topOpenedPages[0]?.path || '—'}</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform text-blue-500" />
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('announcements')}
          className={`p-5 rounded-2xl border text-left transition-all hover:-translate-y-0.5 cursor-pointer group ${cardClass}`}
        >
          <div className="flex items-center justify-between text-xs font-bold text-sky-400 mb-2">
            <span>Announcements</span>
            <Megaphone className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black">{announcements.length}</p>
          <p className="text-[11px] text-zinc-400 mt-1 flex items-center justify-between">
            <span>{announcementStats.liveCount} published live</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform text-sky-400" />
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('feedback')}
          className={`p-5 rounded-2xl border text-left transition-all hover:-translate-y-0.5 cursor-pointer group ${cardClass}`}
        >
          <div className="flex items-center justify-between text-xs font-bold text-emerald-500 mb-2">
            <span>Feedback & Ideas</span>
            <MessageSquareHeart className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black">{feedbackItems.length}</p>
          <p className="text-[11px] text-zinc-400 mt-1 flex items-center justify-between">
            <span>Avg rating: {feedbackStats.avgRating} / 5</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform text-emerald-500" />
          </p>
        </button>
      </div>

      {/* Charts Grid (Chart.js): Users Analytics + Announcements + Feedback */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Everyday Users & Opens Line Chart */}
        <div className={`lg:col-span-7 p-5 rounded-2xl border space-y-3 ${cardClass}`}>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-blue-500">
                Daily Users Trend (7 Days)
              </h3>
              <p className="text-[11px] text-zinc-400">Everyday unique users & total page opens</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('analytics')}
              className="text-xs font-bold text-blue-500 hover:underline cursor-pointer"
            >
              Details →
            </button>
          </div>
          <div className="h-60">
            <Line data={dailyUsersChartData} options={cartesianOptions} />
          </div>
        </div>

        {/* Announcements by Category Doughnut Chart */}
        <div className={`lg:col-span-5 p-5 rounded-2xl border space-y-3 ${cardClass}`}>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-sky-400">
                Announcements Breakdown
              </h3>
              <p className="text-[11px] text-zinc-400">Posts grouped by category tag</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('announcements')}
              className="text-xs font-bold text-sky-400 hover:underline cursor-pointer"
            >
              Manage →
            </button>
          </div>
          <div className="h-60">
            <Doughnut data={announcementsChartData} options={doughnutOptions} />
          </div>
        </div>

        {/* Most Opened vs Most Left Pages Bar Chart */}
        <div className={`lg:col-span-7 p-5 rounded-2xl border space-y-3 ${cardClass}`}>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-blue-500">
                Page Activity (Opened vs Left)
              </h3>
              <p className="text-[11px] text-zinc-400">Most opened & most exited routes</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('analytics')}
              className="text-xs font-bold text-blue-500 hover:underline cursor-pointer"
            >
              Full Table →
            </button>
          </div>
          <div className="h-60">
            <Bar data={pageFlowChartData} options={cartesianOptions} />
          </div>
        </div>

        {/* Feedback Status Breakdown Bar Chart */}
        <div className={`lg:col-span-5 p-5 rounded-2xl border space-y-3 ${cardClass}`}>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-emerald-500">
                Feedback Pipeline
              </h3>
              <p className="text-[11px] text-zinc-400">User recommendations by review status</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('feedback')}
              className="text-xs font-bold text-emerald-500 hover:underline cursor-pointer"
            >
              Review →
            </button>
          </div>
          <div className="h-60">
            <Bar data={feedbackChartData} options={cartesianOptions} />
          </div>
        </div>
      </div>
    </div>
  );
}
