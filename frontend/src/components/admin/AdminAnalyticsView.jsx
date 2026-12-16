import React, { useEffect, useMemo, useState } from 'react';
import { Line, Bar } from 'react-chartjs-2';
import {
  BarChart3,
  Users,
  Eye,
  LogOut,
  Trash2,
  TrendingUp,
  RefreshCw
} from 'lucide-react';
import toast from 'react-hot-toast';
import { getCartesianChartOptions } from '../../utils/chartSetup';
import {
  useSiteAnalyticsStore,
  buildAnalyticsSummary
} from '../../stores/useSiteAnalyticsStore';

/**
 * Admin Traffic Analytics view showing everyday unique user counts (Chart.js Line),
 * most opened vs left pages (Chart.js Bar), and route activity table.
 */
export default function AdminAnalyticsView({ darkMode }) {
  const { dailyVisitors, pageEvents, serverSummary, fetchSummary, clearAnalytics } = useSiteAnalyticsStore();
  const [rangeDays, setRangeDays] = useState(7);

  useEffect(() => {
    fetchSummary(rangeDays);
  }, [rangeDays, fetchSummary]);

  const localSummary = useMemo(
    () => buildAnalyticsSummary(dailyVisitors, pageEvents, rangeDays),
    [dailyVisitors, pageEvents, rangeDays]
  );
  const summary = serverSummary || localSummary;

  const cartesianOptions = useMemo(() => getCartesianChartOptions(darkMode), [darkMode]);

  const cardClass = darkMode
    ? 'bg-[#16171d] border-zinc-800 text-zinc-100'
    : 'bg-white border-stone-200/80 text-zinc-900 shadow-xs';

  const topOpened = summary.topOpenedPages[0];
  const topLeft = summary.topLeftPages[0];
  const totalLeaves = summary.pageBreakdown.reduce((sum, r) => sum + r.leaves, 0);

  const dailyChartData = useMemo(
    () => ({
      labels: summary.dailySeries.map((d) => d.label),
      datasets: [
        {
          label: 'Unique Users',
          data: summary.dailySeries.map((d) => d.uniqueUsers),
          borderColor: '#2563eb',
          backgroundColor: 'rgba(56, 189, 248, 0.22)',
          fill: true,
          tension: 0.35,
          pointRadius: 3.5,
          pointBackgroundColor: '#38bdf8'
        },
        {
          label: 'Page Opens',
          data: summary.dailySeries.map((d) => d.opens),
          borderColor: '#38bdf8',
          backgroundColor: 'rgba(37, 99, 235, 0.08)',
          fill: false,
          tension: 0.35,
          borderDash: [4, 4],
          pointRadius: 3
        }
      ]
    }),
    [summary]
  );

  const pagesBarChartData = useMemo(
    () => ({
      labels: summary.pageBreakdown.length > 0 ? summary.pageBreakdown.map((r) => r.path) : ['/'],
      datasets: [
        {
          label: 'Opens',
          data: summary.pageBreakdown.length > 0 ? summary.pageBreakdown.map((r) => r.opens) : [0],
          backgroundColor: '#38bdf8',
          borderRadius: 6
        },
        {
          label: 'Exits (Left)',
          data: summary.pageBreakdown.length > 0 ? summary.pageBreakdown.map((r) => r.leaves) : [0],
          backgroundColor: '#2563eb',
          borderRadius: 6
        }
      ]
    }),
    [summary]
  );

  return (
    <div className="space-y-6">
      {/* Header + Date Range Switcher */}
      <div className={`p-6 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${cardClass}`}>
        <div>
          <div className="flex items-center gap-2 text-blue-500 text-xs font-black uppercase tracking-wider mb-1">
            <BarChart3 className="w-4 h-4" />
            <span>User Traffic & Page Analytics</span>
          </div>
          <h2 className="text-xl font-bold">Daily Visitors & Most Opened / Left Pages</h2>
          <p className={`text-xs mt-0.5 ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
            Tracks unique everyday visitors and which routes users open and exit most often.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {[7, 14, 30].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setRangeDays(d)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                rangeDays === d
                  ? 'bg-gradient-to-r from-sky-400 to-blue-600 text-white'
                  : darkMode
                  ? 'bg-zinc-900 text-zinc-400 hover:text-zinc-200'
                  : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
              }`}
            >
              {d} Days
            </button>
          ))}

          <button
            type="button"
            onClick={() => {
              fetchSummary(rangeDays);
              toast.success('Analytics refreshed');
            }}
            className="px-3 py-1.5 rounded-full text-xs font-bold bg-blue-500/12 hover:bg-blue-500/20 text-blue-500 flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={() => {
              clearAnalytics();
              toast.success('Analytics logs cleared');
            }}
            className="px-3 py-1.5 rounded-full text-xs font-bold bg-rose-500/12 hover:bg-rose-500/20 text-rose-500 flex items-center gap-1 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className={`p-5 rounded-2xl border space-y-2 ${cardClass}`}>
          <div className="flex items-center justify-between text-xs text-zinc-400 font-bold">
            <span>Users Today</span>
            <Users className="w-4 h-4 text-blue-500" />
          </div>
          <p className="text-2xl font-black">{summary.todayUsers}</p>
          <p className="text-[11px] text-zinc-400">Unique visitors today</p>
        </div>

        <div className={`p-5 rounded-2xl border space-y-2 ${cardClass}`}>
          <div className="flex items-center justify-between text-xs text-zinc-400 font-bold">
            <span>{rangeDays}-Day Visitor Sum</span>
            <TrendingUp className="w-4 h-4 text-sky-400" />
          </div>
          <p className="text-2xl font-black">{summary.totalUniqueVisitsRange}</p>
          <p className="text-[11px] text-zinc-400">Daily unique sessions summed</p>
        </div>

        <div className={`p-5 rounded-2xl border space-y-2 ${cardClass}`}>
          <div className="flex items-center justify-between text-xs text-zinc-400 font-bold">
            <span>Most Opened Page</span>
            <Eye className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-lg font-black font-mono truncate">{topOpened?.path || '—'}</p>
          <p className="text-[11px] text-zinc-400">
            {topOpened ? `${topOpened.opens} opens` : 'No traffic recorded yet'}
          </p>
        </div>

        <div className={`p-5 rounded-2xl border space-y-2 ${cardClass}`}>
          <div className="flex items-center justify-between text-xs text-zinc-400 font-bold">
            <span>Most Left Page</span>
            <LogOut className="w-4 h-4 text-rose-500" />
          </div>
          <p className="text-lg font-black font-mono truncate">{topLeft?.path || '—'}</p>
          <p className="text-[11px] text-zinc-400">
            {topLeft ? `${topLeft.leaves} exits • avg ${topLeft.avgDurationSec}s` : 'No exits recorded yet'}
          </p>
        </div>
      </div>

      {/* Interactive Chart.js Graphs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className={`p-6 rounded-2xl border space-y-3 ${cardClass}`}>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black uppercase tracking-wider text-blue-500">
              Everyday Users (Last {rangeDays} Days)
            </h3>
            <span className="text-[11px] text-zinc-400">Unique users per day</span>
          </div>
          <div className="h-64">
            <Line data={dailyChartData} options={cartesianOptions} />
          </div>
        </div>

        <div className={`p-6 rounded-2xl border space-y-3 ${cardClass}`}>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black uppercase tracking-wider text-sky-400">
              Opened vs Left by Page
            </h3>
            <span className="text-[11px] text-zinc-400">Route opens vs exits</span>
          </div>
          <div className="h-64">
            <Bar data={pagesBarChartData} options={cartesianOptions} />
          </div>
        </div>
      </div>

      {/* Page Open & Leave Breakdown Table */}
      <div className={`p-6 rounded-2xl border space-y-4 ${cardClass}`}>
        <h3 className="text-sm font-black uppercase tracking-wider text-blue-500">
          Page Activity Breakdown (Opens vs Exits)
        </h3>

        {summary.pageBreakdown.length === 0 ? (
          <p className="text-xs text-zinc-400 py-4 text-center">
            Visit public pages (Home, Choose Layout, Booth, Announcements, Recommendations) to see page statistics.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className={`border-b text-[11px] uppercase tracking-wider ${darkMode ? 'border-zinc-800 text-zinc-400' : 'border-zinc-200 text-zinc-500'}`}>
                  <th className="py-2.5 pr-4">Page Route</th>
                  <th className="py-2.5 px-3">Opens</th>
                  <th className="py-2.5 px-3">Exits (Left)</th>
                  <th className="py-2.5 px-3">Avg Time</th>
                  <th className="py-2.5 pl-3">Exit Share</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${darkMode ? 'divide-zinc-800' : 'divide-zinc-200/70'}`}>
                {summary.pageBreakdown.map((row) => {
                  const exitShare = totalLeaves > 0 ? Math.round((row.leaves / totalLeaves) * 100) : 0;
                  return (
                    <tr key={row.path}>
                      <td className="py-3 pr-4 font-mono font-bold text-blue-500">{row.path}</td>
                      <td className="py-3 px-3 font-bold">{row.opens}</td>
                      <td className="py-3 px-3 font-bold">{row.leaves}</td>
                      <td className="py-3 px-3 text-zinc-400">{row.avgDurationSec}s</td>
                      <td className="py-3 pl-3">
                        <div className="flex items-center gap-2">
                          <div className={`w-20 h-1.5 rounded-full overflow-hidden ${darkMode ? 'bg-zinc-800' : 'bg-zinc-200'}`}>
                            <div
                              className="h-full bg-gradient-to-r from-sky-400 to-blue-600"
                              style={{ width: `${exitShare}%` }}
                            />
                          </div>
                          <span className="text-[11px] font-mono">{exitShare}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
