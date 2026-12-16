import React, { useState } from 'react';
import {
  LayoutGrid,
  X,
  ExternalLink,
  ChevronRight,
  BarChart3,
  Megaphone,
  MessageSquareHeart,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'analytics', label: 'Users Analytics', icon: BarChart3 },
  { id: 'announcements', label: 'Announcements', icon: Megaphone },
  { id: 'feedback', label: 'Feedback', icon: MessageSquareHeart },
];

export default function AdminSidebar({
  activeNav = 'overview',
  onSelectNav,
  darkMode,
  mobileOpen,
  onCloseMobile,
}) {
  const [isHovered, setIsHovered] = useState(false);
  const isCollapsed = !isHovered;
  const renderNavButton = (item, collapsed) => {
    const Icon = item.icon;
    const isActive = activeNav === item.id;

    if (collapsed) {
      return (
        <button
          key={item.id}
          onClick={() => {
            if (onSelectNav) onSelectNav(item.id);
            if (onCloseMobile) onCloseMobile();
          }}
          aria-label={item.label}
          className={`w-full h-11 flex items-center justify-center rounded-xl transition-all cursor-pointer relative group ${
            isActive
              ? 'bg-gradient-to-r from-sky-400 to-blue-600 text-white font-bold shadow-xs'
              : darkMode
              ? 'text-zinc-400 hover:text-white hover:bg-zinc-800/60'
              : 'text-zinc-700 hover:text-zinc-950 hover:bg-stone-100'
          }`}
        >
          <Icon className="w-5 h-5 shrink-0" />
          <span
            className={`absolute left-full ml-3 px-2.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shadow-xl border pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity z-50 ${
              darkMode
                ? 'bg-[#1e2029] border-zinc-700/80 text-zinc-100'
                : 'bg-white border-stone-200/90 text-zinc-900 shadow-stone-300/40'
            }`}
          >
            {item.label}
          </span>
        </button>
      );
    }

    return (
      <button
        key={item.id}
        onClick={() => {
          if (onSelectNav) onSelectNav(item.id);
          if (onCloseMobile) onCloseMobile();
        }}
        className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all cursor-pointer ${
          isActive
            ? 'bg-gradient-to-r from-sky-400 to-blue-600 text-white font-bold shadow-xs'
            : darkMode
            ? 'text-zinc-400 hover:text-white hover:bg-zinc-800/60'
            : 'text-zinc-700 hover:text-zinc-950 hover:bg-stone-100'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <Icon
            className={`w-4 h-4 shrink-0 transition-colors ${
              isActive ? 'text-white' : darkMode ? 'text-zinc-400' : 'text-zinc-500'
            }`}
          />
          <span className="truncate">{item.label}</span>
        </div>
        {isActive && <span className="w-1.5 h-1.5 rounded-full bg-white shrink-0 ml-1" />}
      </button>
    );
  };

  const sidebarContent = (collapsed) => (
    <div className="h-full flex flex-col justify-between select-none">
      {/* Top: Logo */}
      <div
        className={`shrink-0 flex items-center border-b transition-all duration-300 ${
          collapsed ? 'p-3 justify-center' : 'px-5 py-4 justify-between'
        } ${darkMode ? 'border-zinc-800/40' : 'border-stone-100'}`}
      >
        {collapsed ? (
          <Link
            to="/admin/dashboard"
            title="Foto Booth Dashboard"
            className="flex items-center justify-center cursor-pointer hover:scale-105 transition-transform"
          >
            <img
              src="/logos/logo.png"
              alt="Foto Booth Logo"
              className={`h-7 w-auto max-w-[42px] object-contain transition-all ${
                darkMode ? 'invert drop-shadow-[0_0_6px_rgba(255,255,255,0.2)]' : ''
              }`}
            />
          </Link>
        ) : (
          <>
            <Link
              to="/admin/dashboard"
              className="flex items-center gap-3 group transition-opacity hover:opacity-90 cursor-pointer min-w-0"
            >
              <img
                src="/logos/logo.png"
                alt="Foto Booth Logo"
                className={`h-8 w-auto max-w-[140px] object-contain transition-all ${
                  darkMode ? 'invert drop-shadow-[0_0_8px_rgba(255,255,255,0.2)]' : ''
                }`}
              />
            </Link>

            {onCloseMobile && (
              <button
                onClick={onCloseMobile}
                aria-label="Close menu"
                className={`md:hidden p-1.5 rounded-xl transition-colors cursor-pointer ${
                  darkMode ? 'hover:bg-zinc-800 text-zinc-400' : 'hover:bg-stone-100 text-zinc-600'
                }`}
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </>
        )}
      </div>

      {/* Middle: Core 4 Admin Tabs */}
      <div
        className={`flex-1 overflow-y-auto space-y-4 py-3 transition-all duration-300 ${
          collapsed ? 'px-2' : 'px-3'
        }`}
      >
        <div className="space-y-1">
          {!collapsed && (
            <p
              className={`px-3 pb-1 text-[10px] font-bold tracking-wider uppercase font-sans ${
                darkMode ? 'text-zinc-500' : 'text-zinc-400'
              }`}
            >
              Admin Console
            </p>
          )}
          {NAV_ITEMS.map((item) => renderNavButton(item, collapsed))}
        </div>
      </div>

      {/* Bottom: Public Website Shortcut */}
      <div className={`p-3 border-t ${darkMode ? 'border-zinc-800/40' : 'border-stone-100'}`}>
        {collapsed ? (
          <Link
            to="/"
            title="Open Public Photobooth"
            className={`w-full h-11 flex items-center justify-center rounded-xl transition-all cursor-pointer relative group ${
              darkMode ? 'text-sky-400 hover:bg-blue-500/10' : 'text-blue-600 hover:bg-sky-50'
            }`}
          >
            <ExternalLink className="w-5 h-5 shrink-0" />
            <span
              className={`absolute left-full ml-3 px-2.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shadow-xl border pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity z-50 ${
                darkMode
                  ? 'bg-[#1e2029] border-zinc-700/80 text-zinc-100'
                  : 'bg-white border-stone-200/90 text-zinc-900 shadow-stone-300/40'
              }`}
            >
              Public Website
            </span>
          </Link>
        ) : (
          <Link
            to="/"
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all ${
              darkMode ? 'text-sky-400 hover:bg-blue-500/10' : 'text-blue-600 hover:bg-sky-50'
            }`}
          >
            <span className="flex items-center gap-3">
              <ExternalLink className="w-4 h-4 shrink-0" />
              <span className="truncate">Public Website</span>
            </span>
            <ChevronRight className="w-3.5 h-3.5 opacity-50 shrink-0" />
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <>
      <aside
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`hidden md:flex flex-col h-[calc(100vh-1.5rem)] my-3 ml-3 shrink-0 rounded-2xl border transition-all duration-300 ease-in-out z-20 overflow-hidden shadow-xs ${
          isCollapsed ? 'w-18 lg:w-20' : 'w-64 lg:w-72'
        } ${
          darkMode
            ? 'bg-[#16171d] border-zinc-800/50 text-zinc-200'
            : 'bg-white border-stone-200/70 text-zinc-800'
        }`}
      >
        {sidebarContent(isCollapsed)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex p-3">
          <div className="fixed inset-0 bg-black/40 transition-opacity" onClick={onCloseMobile} />
          <div
            className={`relative z-10 w-72 max-w-[85vw] h-full rounded-2xl border shadow-xl animate-in slide-in-from-left duration-150 overflow-hidden ${
              darkMode
                ? 'bg-[#16171d] border-zinc-800/50 text-zinc-200'
                : 'bg-white border-stone-200/70 text-zinc-800'
            }`}
          >
            {sidebarContent(false)}
          </div>
        </div>
      )}
    </>
  );
}
