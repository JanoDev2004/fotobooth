import React from 'react';

export default function WelcomeBanner({ user, darkMode }) {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const adminName = user?.fullName ? user.fullName.split(' ')[0] : 'Admin';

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
          Your photobooth creative studio is ready. What would you like to create today?
        </p>
      </div>

      {/* Clean Status Pill */}
      <div className="shrink-0 flex items-center gap-2">
        <div
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-2 ${
            darkMode
              ? 'bg-[#16171d] border-zinc-800 text-zinc-300'
              : 'bg-white border-stone-200 text-zinc-700 shadow-xs'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[11px] font-mono">Studio Engine Ready</span>
        </div>
      </div>
    </section>
  );
}
