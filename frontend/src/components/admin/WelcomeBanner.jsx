import React from 'react';

export default function WelcomeBanner({ user, darkMode, stats }) {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const adminName = user?.fullName ? user.fullName.split(' ')[0] : 'Admin';
  const todayUsers = stats?.todayUsers ?? 0;
  const unreadTotal = stats?.unreadFeedback ?? 0;
  const recommendationsCount = stats?.recommendationsCount ?? 0;
  const heroSlidesCount = stats?.heroSlidesCount ?? 0;

  return (
    <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pt-1">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          {getGreeting()}, {adminName} 👋
        </h1>
        <p
          className={`text-xs sm:text-sm mt-1 font-medium ${
            darkMode ? 'text-zinc-400' : 'text-zinc-500'
          }`}
        >
          {todayUsers} visitor{todayUsers === 1 ? '' : 's'} today · {unreadTotal} unread{' '}
          {unreadTotal === 1 ? 'entry' : 'entries'} · {recommendationsCount} recommendation
          {recommendationsCount === 1 ? '' : 's'} · {heroSlidesCount} Hero Gallery strip
          {heroSlidesCount === 1 ? '' : 's'}.
        </p>
      </div>
    </section>
  );
}
