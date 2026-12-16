import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Filler,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Filler,
  Tooltip,
  Legend
);

/**
 * Builds consistent dark/light theme options for Chart.js Line & Bar charts.
 */
export function getCartesianChartOptions(darkMode) {
  const tickColor = darkMode ? '#a1a1aa' : '#52525b';
  const gridColor = darkMode ? 'rgba(63, 63, 70, 0.35)' : 'rgba(228, 228, 231, 0.8)';

  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false
    },
    plugins: {
      legend: {
        labels: {
          color: darkMode ? '#e4e4e7' : '#27272a',
          boxWidth: 10,
          boxHeight: 10,
          usePointStyle: true,
          pointStyle: 'circle',
          font: { size: 11, weight: 'bold' }
        }
      },
      tooltip: {
        backgroundColor: darkMode ? '#18181b' : '#ffffff',
        titleColor: darkMode ? '#f4f4f5' : '#09090b',
        bodyColor: darkMode ? '#d4d4d8' : '#3f3f46',
        borderColor: darkMode ? '#3f3f46' : '#e4e4e7',
        borderWidth: 1,
        padding: 10,
        cornerRadius: 10
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: tickColor, font: { size: 10, weight: '600' } }
      },
      y: {
        beginAtZero: true,
        grid: { color: gridColor },
        ticks: {
          color: tickColor,
          precision: 0,
          font: { size: 10 }
        }
      }
    }
  };
}

/**
 * Builds theme options for Chart.js Doughnut charts.
 */
export function getDoughnutChartOptions(darkMode) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '64%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: darkMode ? '#e4e4e7' : '#27272a',
          boxWidth: 10,
          boxHeight: 10,
          usePointStyle: true,
          pointStyle: 'circle',
          padding: 14,
          font: { size: 11, weight: 'bold' }
        }
      },
      tooltip: {
        backgroundColor: darkMode ? '#18181b' : '#ffffff',
        titleColor: darkMode ? '#f4f4f5' : '#09090b',
        bodyColor: darkMode ? '#d4d4d8' : '#3f3f46',
        borderColor: darkMode ? '#3f3f46' : '#e4e4e7',
        borderWidth: 1,
        padding: 10,
        cornerRadius: 10
      }
    }
  };
}
